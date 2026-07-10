import { IsNumber, IsUUID } from 'class-validator';

export class ViewPostDto {
  id: string;
  userId: string; // ???
  description: string;
  imageUrl: string | null;
  //createdAt: Date; ???
  //updatedAt: Date; ???
}

export class PageNumber {
  @IsNumber()
  page: number;
}

export class UserId {
  @IsUUID()
  userId: string;
}
