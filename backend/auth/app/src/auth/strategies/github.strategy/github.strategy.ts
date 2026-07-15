import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-github2';

@Injectable()
export class GithubStrategy extends PassportStrategy(Strategy, 'github') {
  constructor() {
    super({
      clientID: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
      callbackURL: process.env.GITHUB_CALLBACK!,
      scope: ['user:email'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: Function,
  ): Promise<any> {
    const { username, emails, photos } = profile;
    
    const user = {
      githubId: profile.id,
      username: username,
      email: emails && emails[0] ? emails[0].value : null,
      avatar: photos && photos[0] ? photos[0].value : null,
      accessToken,
    };
    
    done(null, user);
  }
}