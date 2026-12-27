import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MatTooltip } from '@angular/material/tooltip';

import { FsApi } from '@firestitch/api';
import { FsBadgeModule } from '@firestitch/badge';
import { index } from '@firestitch/common';
import { FsDateModule } from '@firestitch/date';
import { DevicePlatforms, FsDeviceModule } from '@firestitch/device';
import { IFilterConfigItem, ItemType } from '@firestitch/filter';
import { FsIpModule } from '@firestitch/ip';
import { FsListComponent, FsListConfig, FsListModule } from '@firestitch/list';
import { FsPrompt } from '@firestitch/prompt';

import { Subject } from 'rxjs';
import { map, switchMap, takeUntil } from 'rxjs/operators';

import { SigninMethods } from '../../../../consts/signin-methods.const';
import { SigninStates } from '../../../../consts/signin-states.const';
import { SigninTypes } from '../../../../consts/signin-types.const';
import { SigninVerificationCodeStates } from '../../../../consts/signin-verification-code-states.const';
import { SigninState } from '../../../../enums/signin-state.enum';
import { SigninAccountLinkPipe } from '../../pipes/signin-account-link.pipe';


@Component({
  selector: 'fs-signins',
  templateUrl: './signins.component.html',
  styleUrls: ['./signins.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    FsListModule,
    FsBadgeModule,
    NgTemplateOutlet,
    MatTooltip,
    FsDeviceModule,
    FsIpModule,
    FsDateModule,
    RouterLink,
    SigninAccountLinkPipe,
  ],
})
export class FsSigninsComponent implements OnInit, OnDestroy {

  @Input()
  public appendFilters: IFilterConfigItem[];

  @Input()
  public apiUrl = 'signins';

  @Input()
  public prependFilters: IFilterConfigItem[];

  @Input()
  public accountId: number;

  /**
   * Where a person's name links to, as router link commands with :accountId in place of
   * their account's id: ['/admin/accounts/accounts', ':accountId']. A sign-in with no account,
   * or with a deleted one, shows the name as plain text.
   */
  public accountLink = input<string | string[]>();

  /**
   * Emits the sign-in whose name was clicked. Not used when accountLink is set.
   *
   * @deprecated Use accountLink, which makes the name a real link.
   */
  @Output()
  public accountClick = new EventEmitter();

  @ViewChild(FsListComponent)
  public listComponent: FsListComponent;

  public listConfig: FsListConfig;
  public SigninTypes = index(SigninTypes, 'value', 'name');
  public SigninStates = index(SigninStates, 'value', 'name');
  public SigninVerificationCodeStates = index(SigninVerificationCodeStates, 'value', 'name');
  public SigninMethods = index(SigninMethods, 'value', 'name');
  public SigninState = SigninState;

  private _destroy$ = new Subject();
  private _prompt = inject(FsPrompt);
  private _api = inject(FsApi);

  public ngOnInit(): void {
    this._initListConfig();
  }

  public ngOnDestroy(): void {
    this._destroy$.next(null);
    this._destroy$.complete();
  }

  public export(query) {
    this._api.createApiFile(`${this.apiUrl}/export`, {
      data: query,
    })
      .download();
  }

  private _initListConfig(): void {
    this.listConfig = {
      sort: { value: 'createDate', direction: 'desc' },
      filters: [
        ...(this.prependFilters || []),
        {
          name: 'keyword',
          type: ItemType.Keyword,
          label: 'Search',
        },
        {
          name: 'createDate',
          type: ItemType.DateRange,
          label: ['From', 'To'],
        },
        {
          name: 'type',
          type: ItemType.Select,
          multiple: true,
          values: SigninTypes,
          label: 'Type',
        },
        {
          name: 'state',
          type: ItemType.Select,
          multiple: true,
          values: SigninStates,
          label: 'Status',
        },
        {
          name: 'method',
          type: ItemType.Select,
          multiple: true,
          values: SigninMethods,
          label: 'Method',
        },
        {
          name: 'platform',
          type: ItemType.Select,
          multiple: true,
          values: DevicePlatforms.map((platform) => ({
            name: platform.name,
            value: platform.type,
          })),
          label: 'Platform',
        },
        ...(this.appendFilters || []),
      ],
      actions: [
        {
          label: 'Export',
          primary: false,
          click: () => {
            this.export({
              ...this.listComponent.filterRef.query,
              accountId: this.accountId,
            });
          },
        },
      ],
      rowActions: [
        {
          label: 'Sign out',
          click: (signin) => {
            this._prompt.confirm({
              title: 'Confirm',
              template: 'Are you sure you would like to sign out this sign in?',
            })
              .pipe(
                switchMap(() => this._api.post([this.apiUrl, signin.id, 'signout'].join('/'))),
                takeUntil(this._destroy$),
              )
              .subscribe(() => {
                this.listComponent.reload();
              });
          },
        },
      ],
      fetch: (query) => {
        if (!this.accountId) {
          query = {
            ...query,
            accounts: true,
            accountAvatars: true,
          };
        }

        query = {
          ...query,
          verificationCodes: true,
          ips: true,
          devices: true,
          accountId: this.accountId,
        };

        return this._api.get(this.apiUrl, query)
          .pipe(
            map((response) => {
              return {
                data: response.signins,
                paging: response.paging,
              };
            }),
          );
      },
    };
  }

}
