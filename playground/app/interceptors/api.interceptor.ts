
import { makeInterceptorFactory } from '@firestitch/api';

import { Observable } from 'rxjs';

import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';


export class ApiInterceptor implements HttpInterceptor {

  constructor(
    public config,
    public data,
  ) {
  }

  public intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // The sign-ins are for a signed-in admin alone, so the demo reads its own sample of them
    const url = req.url === 'signins' ?
      'assets/signins.json' :
      'https://specify.firestitch.dev/api/'.concat(req.url);

    return next.handle(req.clone({ url }));
  }
}

export const ApiInterceptorFactory = makeInterceptorFactory(ApiInterceptor);
