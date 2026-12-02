import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { InterviewController } from "./interview.controller";

@Module({
  imports: [
    HttpModule,
    ClientsModule.register([
      {
        name: "USER_SERVICE",
        transport: Transport.TCP,
        options: {
          host: "ms-user",
          port: 3000,
        },
      },
    ]),
  ],
  controllers: [InterviewController],
})
export class InterviewModule {}