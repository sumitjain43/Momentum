export class NotificationService {
  constructor(channel) {
    this.channel = channel;
  }

  async send() {
    throw new Error(`${this.channel} notification provider is not configured.`);
  }

  async sendTemplate(recipient, template, variables = {}) {
    return this.send({ recipient, template, variables });
  }
}
