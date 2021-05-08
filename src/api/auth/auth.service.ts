import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import DiscordOauth2 from 'discord-oauth2';

@Injectable()
export class AuthService {
  oauth = {
    clientID: <string>(this.config.get('oauth.clientID')),
    clientSecret: <string>(this.config.get('oauth.clientSecret')),
    authorisationURL: <string>(this.config.get('oauth.authorisationURL')),
    redirectURI: <string>(this.config.get('oauth.redirectURI')),
  };

  oauthClient = new DiscordOauth2({
    version: 'v8',
    clientId: this.oauth.clientID,
    clientSecret: this.oauth.clientSecret,
    redirectUri: this.oauth.redirectURI,
  });

  constructor(private readonly config: ConfigService) { }
}
