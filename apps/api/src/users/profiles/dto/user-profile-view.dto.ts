import { Prisma, ProfileType } from '@/libs/prisma';

export class ProfileViewDto {
  userId: string;
  login: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  birthDate: string | null;
  country: string | null;
  city: string | null;
  description: string | null;
  avatarLink: string | null;
  subscriptionTier: ProfileType | null;
  subscriptionExpiresAt: string | null;

  static toViewDto(profile: Prisma.ProfileGetPayload<{ include: { user: true } }>): ProfileViewDto {
    return {
      userId: profile.userId,
      login: profile.user.login ?? 'OAuth user', //TODO автоген логина при oauth ?
      email: profile.user.email,
      firstName: profile.firstName,
      lastName: profile.lastName,
      birthDate: profile.birthDate?.toDateString() ?? null,
      country: profile.country,
      city: profile.city,
      description: profile.aboutMe,
      avatarLink: profile.imageUrl,
      subscriptionTier: profile.subscriptionTier,
      subscriptionExpiresAt: profile.subscriptionExpiresAt?.toDateString() ?? null
    };
  }
}
