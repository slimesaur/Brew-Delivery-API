import { Injectable, Logger } from '@nestjs/common';
import Handlebars from 'handlebars';
import { SmsMessage, SMSApi, SmsMessageCollection } from 'clicksend';
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';

import { EnvService } from '@/infra/env/env.service';

interface SendProps {
  to: string;
  template?: {
    name: string;
    data: Record<string, any>;
  };
  body?: string;
}

@Injectable()
export class ClickSendService {
  private readonly api: SMSApi;
  private readonly source = 'BREW_API';
  private readonly templatePath: string;
  private readonly isTest;
  private templates: Record<string, Handlebars.TemplateDelegate> = {};

  private readonly logger = new Logger(ClickSendService.name);

  constructor(private envService: EnvService) {
    const username = this.envService.get('CLICKSEND_USERNAME');
    const key = this.envService.get('CLICKSEND_KEY');
    this.isTest = this.envService.get('CLICKSEND_TEST');

    if (!username) {
      throw new Error('Missing CLICKSEND_USERNAME');
    }

    if (!key) {
      throw new Error('Missing CLICKSEND_KEY');
    }

    this.api = new SMSApi(username, key);
    this.templatePath = resolve(__dirname, '..', 'templates');
  }

  async send({ to, template, body }: SendProps) {
    try {
      const message = new SmsMessage();

      if (template) {
        const templateMessage = await this.convertTemplateToMessage(
          template.name,
          template.data,
        );

        if (!templateMessage) {
          throw new Error('Error converting template to message');
        }

        message.body = templateMessage;
      } else if (body) {
        message.body = body;
      } else {
        throw new Error('Missing body or template');
      }

      message.to = to;
      message.source = this.source;

      if (this.isTest) {
        this.logger.debug('Mode test enabled, not sending sms');
        return true;
      }

      const collection = new SmsMessageCollection();

      collection.messages = [message];

      const res = await this.api.smsSendPost(collection);

      this.logger.debug('SMS Sent');
      this.logger.debug(res);

      if (res?.body?.response_code !== 'SUCCESS') {
        return false;
      }

      const { data } = res.body;

      if (!data || !data.messages || !data.messages.length) {
        this.logger.error('Empty response on send sms');
        this.logger.error(data);

        return false;
      }

      const [sms] = data.messages;

      if (sms.status !== 'SUCCESS') {
        this.logger.error(`Error on send sms to: ${to}`);
        this.logger.error(sms);

        return false;
      }

      return true;
    } catch (err) {
      this.logger.error('Error on send sms');
      this.logger.error(err);
      return false;
    }
  }

  private async convertTemplateToMessage(
    template: string,
    data: Record<string, any>,
  ) {
    try {
      if (!Object.keys(this.templates).length) await this.listTemplates();

      const templateFn = this.templates[template];

      if (!templateFn) {
        throw new Error(`Template ${template} not found`);
      }

      return templateFn(data);
    } catch (err) {
      this.logger.error('Error on convert template to message');
      this.logger.error(err);
      return null;
    }
  }

  private async listTemplates() {
    const files = await readdir(this.templatePath);

    const hbsFiles = files.filter((file) => file.endsWith('.hbs'));

    await Promise.all(
      hbsFiles.map(async (fileName) => {
        const file = await readFile(resolve(this.templatePath, fileName));

        this.templates[fileName] = Handlebars.compile(file.toString());
      }),
    );
  }
}
