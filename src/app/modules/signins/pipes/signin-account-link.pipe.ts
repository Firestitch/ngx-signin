import { Pipe, PipeTransform } from '@angular/core';

import { AccountState } from '../../../enums/account-state.enum';
import { ISignin } from '../../../interfaces/signin';


/**
 * The router link of a sign-in's account: the link given, with its :accountId replaced.
 * Null when there is no account to open: none was matched, or it is deleted.
 */
@Pipe({
  name: 'signinAccountLink',
  standalone: true,
})
export class SigninAccountLinkPipe implements PipeTransform {

  public transform(link: string | string[], signin: ISignin): string[] {
    const account = signin.account;

    if (!link || !account || account.state === AccountState.Deleted) {
      return null;
    }

    return [link]
      .flat()
      .map((command: string) => command.replace(':accountId', String(account.id)));
  }

}
