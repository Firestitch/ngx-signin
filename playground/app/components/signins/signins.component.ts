import { ChangeDetectionStrategy, Component } from '@angular/core';

import { FsSigninsComponent } from '@firestitch/signin';


@Component({
  selector: 'app-signins',
  templateUrl: './signins.component.html',
  styleUrls: ['./signins.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [FsSigninsComponent],
})
export class SigninsComponent {}
