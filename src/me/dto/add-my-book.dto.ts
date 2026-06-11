import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class AddMyBookDto {
  @IsString({ message: "Назва книги має бути рядком" })
  @IsNotEmpty({ message: "Назва книги не може бути порожньою" })
  @MaxLength(255, {
    message: "Назва книги не повинна перевищувати 255 символів",
  })
  name: string;

  @IsString({ message: "Імʼя автора має бути рядком" })
  @IsNotEmpty({ message: "Вкажіть автора книги" })
  @MaxLength(255, {
    message: "Імʼя автора не повинно перевищувати 255 символів",
  })
  author: string;

  @IsString()
  @IsNotEmpty({ message: "Додайте обкладинку книги" })
  photo: string;
}
