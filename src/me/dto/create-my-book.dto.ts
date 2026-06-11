import { User } from "src/user/entities/user.entity";
import { AddMyBookDto } from "./add-my-book.dto";

export class CreateMyBookDto extends AddMyBookDto {
  user: User;
}
