import { Inject, Injectable } from '@nestjs/common';
import { PostsRepository } from '@/apps/api/src/posts/posts.repository';
import { Prisma } from '@/libs/prisma';
import { PostData } from '@/apps/api/src/posts/types';
import { IMAGE_STORAGE } from '@/apps/api/src/adapters/file-storage/storage.interface';
import { SupabaseStorage } from '@/apps/api/src/adapters/file-storage/supabase/supabase.service';

@Injectable()
export class PostsService {
  constructor(
    @Inject(IMAGE_STORAGE)
    private readonly supabaseStorage: SupabaseStorage,
    private postsRepository: PostsRepository
  ) {}

  async create(data: PostData, file: Express.Multer.File) {
    const { userId, description } = data;
    const { originalname } = file;

    const path = await this.supabaseStorage.uploadImage('images/' + originalname, file.buffer);
    const imageUrl = await this.supabaseStorage.getLink(path);
    const post: Prisma.PostCreateInput = {
      description,
      imageUrl,
      user: { connect: { id: userId } }
    };

    await this.postsRepository.create(post);
  }
}
