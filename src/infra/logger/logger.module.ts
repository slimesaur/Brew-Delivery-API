import { Module } from '@nestjs/common';
import { Request } from 'express';
import { LoggerModule as PinoLoggerModule } from 'nestjs-pino';

import { EnvModule } from '../env/env.module';
import { EnvService } from '../env/env.service';
import { LoggerService } from './logger.service';

const statusText: Record<string, string> = {
  '202': 'Accepted',
  '502': 'Bad Gateway',
  '400': 'Bad Request',
  '409': 'Conflict',
  '100': 'Continue',
  '201': 'Created',
  '417': 'Expectation Failed',
  '424': 'Failed Dependency',
  '403': 'Forbidden',
  '504': 'Gateway Timeout',
  '410': 'Gone',
  '505': 'HTTP Version Not Supported',
  '418': "I'm a teapot",
  '419': 'Insufficient Space on Resource',
  '507': 'Insufficient Storage',
  '500': 'Internal Server Error',
  '411': 'Length Required',
  '423': 'Locked',
  '420': 'Method Failure',
  '405': 'Method Not Allowed',
  '301': 'Moved Permanently',
  '302': 'Moved Temporarily',
  '207': 'Multi-Status',
  '300': 'Multiple Choices',
  '511': 'Network Authentication Required',
  '200': 'No Content',
  '203': 'Non Authoritative Information',
  '406': 'Not Acceptable',
  '404': 'Not Found',
  '501': 'Not Implemented',
  '304': 'Not Modified',
  '204': 'OK',
  '206': 'Partial Content',
  '402': 'Payment Required',
  '308': 'Permanent Redirect',
  '412': 'Precondition Failed',
  '428': 'Precondition Required',
  '102': 'Processing',
  '407': 'Proxy Authentication Required',
  '431': 'Request Header Fields Too Large',
  '408': 'Request Timeout',
  '413': 'Request Entity Too Large',
  '414': 'Request-URI Too Long',
  '416': 'Requested Range Not Satisfiable',
  '205': 'Reset Content',
  '303': 'See Other',
  '503': 'Service Unavailable',
  '101': 'Switching Protocols',
  '307': 'Temporary Redirect',
  '429': 'Too Many Requests',
  '401': 'Unauthorized',
  '451': 'Unavailable For Legal Reasons',
  '422': 'Unprocessable Entity',
  '415': 'Unsupported Media Type',
  '305': 'Use Proxy',
};

const level = (env: string) => {
  if (env === 'test') {
    return 'error';
  }

  if (env !== 'production') {
    return 'debug';
  }

  return 'info';
};

@Module({
  imports: [
    PinoLoggerModule.forRootAsync({
      imports: [EnvModule],
      inject: [EnvService],
      useFactory(env: EnvService) {
        return {
          pinoHttp: {
            name: `${env.get('APP_NAME')}-logger`,
            level: level(env.get('NODE_ENV')),
            customLogLevel: (req, res, err) => {
              if (res.statusCode == 404) return 'debug';

              if (res.statusCode >= 400 && res.statusCode < 500) {
                return 'warn';
              } else if (res.statusCode >= 500 || err) {
                return 'error';
              }

              return 'debug';
            },
            customSuccessMessage: (req, res) => {
              return res.statusCode >= 400 && res.statusCode < 500
                ? `${res.statusCode} ${statusText[res.statusCode]} `
                : `${res.statusCode} ${statusText[res.statusCode]}`.trim();
            },
            customErrorMessage: (req, res, error) => {
              return `${res.statusCode} ${statusText[res.statusCode]} ${
                error.message ? `- ${error.message}` : ''
              }`;
            },
            redact: [
              'document',
              'email',
              'password',
              'password_confirmation',
              'accessToken',
            ],
            transport:
              env.get('NODE_ENV') === 'production'
                ? {
                    target: '@logtail/pino',
                    options: {
                      sourceToken: env.get('LOGGER_TOKEN'),
                      options: { endpoint: env.get('LOGGER_URL') },
                    },
                  }
                : {
                    target: 'pino-pretty',
                    options: {
                      colorize: true,
                      levelFirst: true,
                      translateTime: true,
                    },
                  },
            serializers: {
              req(req: Request) {
                req.body = req.body;

                return req;
              },
            },
          },
        };
      },
    }),
  ],
  providers: [LoggerService],
})
export class LoggerModule {}
