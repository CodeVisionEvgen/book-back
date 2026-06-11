import { ConfigService } from "@nestjs/config";
import { MailerOptions } from "@nestjs-modules/mailer";

export const MailerConfig = (configService: ConfigService): MailerOptions => {
  return {
    transport: {
      host: "smtp.gmail.com",
      port: 587,
      auth: {
        user: configService.get("MAILER_USER"),
        pass: configService.get("MAILER_PASS"),
      },
    },
    defaults: {
      from: '"No Reply" <noreply@example.com>',
    },
  };
};
