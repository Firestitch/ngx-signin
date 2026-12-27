import { AccountState } from '../enums/account-state.enum';


export interface ISigninAccount {
  readonly id: number;
  name: string;
  state?: AccountState;
  email: string;
  avatarUrl: string;
}
