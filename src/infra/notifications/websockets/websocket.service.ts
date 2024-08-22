import { Logger, UseGuards } from '@nestjs/common';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

import { JwtAuthGuard } from '@/infra/auth/jwt-auth.guard';
import { CurrentUser, UserPayload } from '@/infra/auth/current-user-decorator';
import { JwtHelper } from '@/infra/auth/jwt.helper';

@UseGuards(JwtAuthGuard)
@WebSocketGateway({ cors: true })
export class WebSocketService
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  private readonly server!: Server;
  private readonly logger = new Logger(WebSocketService.name);

  constructor(private readonly jwtHelper: JwtHelper) {}

  afterInit() {
    this.logger.debug('Websocket initialized');
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`${client.id} Client disconnected`);
  }

  async handleConnection(
    client: Socket,
    @CurrentUser() userConnected?: UserPayload,
  ) {
    let user: UserPayload | undefined = userConnected;

    if (!user) {
      const token = this.jwtHelper.extractTokenFromHeader(
        client.handshake.headers.authorization || '',
      );

      const logged = await this.jwtHelper.verifyToken<UserPayload>(token);

      if (logged.isRight()) {
        user = logged.value;

        const isValid = this.jwtHelper.validate(user);

        if (isValid.isLeft()) {
          user = undefined;
        }
      }
    }

    if (!user) {
      client.disconnect(true);
      this.logger.debug(`${client.id} Unauthorized client disconnected`);
      return;
    }

    this.logger.debug(`${client.id} Client connected ${user.sub}`);

    const rooms = this.generateRooms(user);

    client.join(rooms);

    this.logger.debug(`${client.id} Client joined ${rooms}`);
  }

  async emitToUser<T>(userId: string, event: string, data: T): Promise<void> {
    this.server.to(userId).emit(event, data);
  }

  async emitToCompany<T>(
    companyId: string,
    event: string,
    data: T,
  ): Promise<void> {
    this.server.to(companyId).emit(event, data);
    this.server.to('admin').emit(event, data);
  }

  async emitToAll<T>(event: string, data: T): Promise<void> {
    this.server.emit(event, data);
  }

  private generateRooms(user: UserPayload): string[] {
    const rooms: string[] = [user.sub];

    if (user.company_id) {
      rooms.push(user.company_id);
    }

    if (user.roles.includes('admin')) {
      rooms.push('admin');
    }

    return rooms;
  }
}
