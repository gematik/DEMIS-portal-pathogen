/*
    Copyright (c) 2026 gematik GmbH
    Licensed under the EUPL, Version 1.2 or - as soon they will be approved by the
    European Commission – subsequent versions of the EUPL (the "Licence").
    You may not use this work except in compliance with the Licence.
    You find a copy of the Licence in the "Licence" file or at
    https://joinup.ec.europa.eu/collection/eupl/eupl-text-eupl-12
    Unless required by applicable law or agreed to in writing,
    software distributed under the Licence is distributed on an "AS IS" basis,
    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either expressed or implied.
    In case of changes by gematik find details in the "Readme" file.
    See the Licence for the specific language governing permissions and limitations under the Licence.
    *******
    For additional notes and disclaimer from gematik and in case of changes by gematik,
    find details in the "Readme" file.
 */

import { Component, computed, inject, OnDestroy, OnInit } from '@angular/core';
import { MaxHeightContentContainerComponent, PasteBoxComponent, provideStepNavigation, SideNavigationComponent } from '@gematik/demis-portal-core-library';
import { getStepData, StepKey } from './step-data';
import { getStepContents } from './step-contents';
import { FormlyModule } from '@ngx-formly/core';
import { PathogenNotificationService } from './pathogen-notification.service';
import { getNotificationTypeByRouterUrl, NotificationType } from './common/routing-helper';
import { Router } from '@angular/router';
import { isAnonymousNotificationEnabled } from './utils/pathogen-notification-mapper';
import { HexhexbuttonComponent } from './legacy/components/hexhexbutton/hexhexbutton.component';
import { PathogenNotificationPrefillService } from './pathogen-notification-prefill.service';

@Component({
  selector: 'app-pathogen-notification',
  imports: [MaxHeightContentContainerComponent, SideNavigationComponent, FormlyModule, HexhexbuttonComponent, PasteBoxComponent],
  providers: [provideStepNavigation()],
  templateUrl: './pathogen-notification.component.html',
  styleUrls: ['./pathogen-notification.component.scss'],
})
export class PathogenNotificationComponent implements OnInit, OnDestroy {
  readonly pathogenNotificationService = inject(PathogenNotificationService);
  private readonly prefillService = inject(PathogenNotificationPrefillService);
  readonly router = inject(Router);
  notificationType = NotificationType.NominalNotification7_1;

  private readonly stepContents = computed(() => getStepContents(this.pathogenNotificationService));

  /**
   * Maps process steps to their corresponding step content
   */
  public readonly stepsMap = computed(() => {
    const contents = this.stepContents();
    return new Map(getStepData(this.pathogenNotificationService).map(step => [step, contents[step.key as StepKey]]));
  });

  ngOnInit(): void {
    // no validation errors should be shown when first visiting the component
    this.pathogenNotificationService.resetVisitedFlags();
    this.notificationType = getNotificationTypeByRouterUrl(this.router.url);
    this.pathogenNotificationService.initialize(this.notificationType);
  }

  ngOnDestroy(): void {
    this.prefillService.cancelPendingPrefill();
    this.pathogenNotificationService.cancelPendingInitialization();
  }

  protected readonly isAnonymousNotificationEnabled = isAnonymousNotificationEnabled;

  readonly headingTitle = computed(() => {
    switch (this.notificationType) {
      case NotificationType.NominalNotification7_1:
        return 'Erregernachweis (§ 7.1)';
      case NotificationType.NonNominalNotification7_3:
        return 'Erregernachweis';
      case NotificationType.FollowUpNotification7_1:
        return 'Folgemeldung';
      case NotificationType.AnonymousNotification7_3:
        return this.isAnonymousNotificationEnabled() ? 'Erregernachweis (anonym)' : '';
      case NotificationType.FollowUpNotification7_3:
        return 'Folgemeldung (§ 7.3)';
      default:
        return 'Erregernachweis';
    }
  });

  readonly headingDescription = computed(() => {
    switch (this.notificationType) {
      case NotificationType.NominalNotification7_1:
        return 'Meldung eines Erregernachweises gemäß § 7 Abs. 1 IfSG';
      case NotificationType.NonNominalNotification7_3:
        return 'Meldung eines Nachweises von Krankheitserregern gemäß § 7 Abs. 3 IfSG ohne Angaben von Personendaten';
      case NotificationType.FollowUpNotification7_1:
        return 'Meldung eines Nachweises von Krankheitserregern gemäß § 7 Abs. 1 IfSG ohne Angaben von Personendaten';
      case NotificationType.FollowUpNotification7_3:
        return 'Meldung eines Nachweises von Krankheitserregern gemäß § 7 Abs. 3 IfSG ohne Angaben von Personendaten';
      case NotificationType.AnonymousNotification7_3:
        return 'Meldung eines Erregernachweises einer anonymen Testung gemäß § 7 Abs. 3 IfSG';
      default:
        return '';
    }
  });

  handleHexHexChange(): void {
    this.prefillService.populateWithDummyData();
  }

  onClipboardDataPasted(data: Map<string, string>): void {
    this.prefillService.populateFromClipboard(data);
  }
}
