import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  oauth = {
    clientID: <string>(this.config.get('oauth.clientID')),
    clientSecret: <string>(this.config.get('oauth.clientSecret')),
    authorisationURL: <string>(this.config.get('oauth.authorisationURL')),
    callbackURI: <string>(this.config.get('oauth.callbackURI')),
  };

  constructor(private readonly config: ConfigService) { }
}
