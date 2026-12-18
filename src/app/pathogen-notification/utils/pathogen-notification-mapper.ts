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

import { CodeDisplay } from '../../../api/notification';
import { selectNotificationCategoryFields } from '../formly/configs/pathogen/select-notification-category.config';
import { formatCodeDisplayToDesignationOption, formatCodeDisplayToDisplay, mapCodeDisplaysToOptionList } from '../legacy/common-utils';
import { environment } from '../../../environments/environment';
import { FormlyFieldConfig } from '@ngx-formly/core';
import { NotificationType } from '../common/routing-helper';
import { notifiedPersonAnonymousConfigFields, notifiedPersonNotByNameConfigFields } from '@gematik/demis-portal-core-library';
import { GENDER_OPTION_LIST } from '../legacy/formly-options-lists';
import { NotifiedPersonDisclaimer } from './disclaimer-texts';
import { notifiedPersonFormConfigFields } from '../legacy/formly/configs/reusable/notified-person.config';

export function initializeNotifiedPersonFields(notificationType: NotificationType, countryCodeDisplays: CodeDisplay[]): FormlyFieldConfig[] {
  const countryOptions = mapCodeDisplaysToOptionList(countryCodeDisplays);
  const options = { filterableSelectIsActivated: isFilterablePathogenEnabled() };
  switch (notificationType) {
    case NotificationType.FollowUpNotification7_1:
      return notifiedPersonAnonymousConfigFields(countryOptions, GENDER_OPTION_LIST, NotifiedPersonDisclaimer.FOLLOW_UP_DISCLAIMER, options);
    case NotificationType.FollowUpNotification7_3:
      return notifiedPersonAnonymousConfigFields(countryOptions, GENDER_OPTION_LIST, NotifiedPersonDisclaimer.FOLLOW_UP_NONNOMINAL_DISCLAIMER, options);
    case NotificationType.AnonymousNotification7_3:
      return notifiedPersonAnonymousConfigFields(countryOptions, GENDER_OPTION_LIST, NotifiedPersonDisclaimer.ANONYMOUS_DISCLAIMER, options);
    case NotificationType.NonNominalNotification7_3:
      return notifiedPersonNotByNameConfigFields(countryOptions, GENDER_OPTION_LIST, NotifiedPersonDisclaimer.NON_NOMINAL_DISCLAIMER, options);
    default:
      return notifiedPersonFormConfigFields(countryCodeDisplays);
  }
}

export const isNonNominalNotificationEnabled = () => environment.featureFlags?.FEATURE_FLAG_NON_NOMINAL_NOTIFICATION;
export const isAnonymousNotificationEnabled = () => environment.featureFlags?.FEATURE_FLAG_ANONYMOUS_NOTIFICATION;
export const isFollowUpNonNominalEnabled = () => environment.featureFlags?.FEATURE_FLAG_FOLLOW_UP_7_3 && isNonNominalNotificationEnabled();
export const isFilterablePathogenEnabled = () => environment.featureFlags?.FEATURE_FLAG_FILTERABLE_PATHOGEN;

export const isNonNominalNotification = (notificationType: NotificationType) => {
  return (
    notificationType === NotificationType.NonNominalNotification7_3 ||
    notificationType === NotificationType.AnonymousNotification7_3 ||
    notificationType === NotificationType.FollowUpNotification7_3
  );
};

export const isFollowUpNotification = (notificationType: NotificationType) =>
  notificationType === NotificationType.FollowUpNotification7_1 || notificationType === NotificationType.FollowUpNotification7_3;

export const initializeSelectPathogenFields = (
  federalStateCodeDisplays: CodeDisplay[],
  pathogenCodeDisplays: CodeDisplay[],
  notificationType: NotificationType,
  selectPathogen?: (pathogen: CodeDisplay) => void
) => {
  return selectNotificationCategoryFields(
    federalStateCodeDisplays,
    pathogenCodeDisplays.map(formatCodeDisplayToDisplay),
    [],
    notificationType,
    selectPathogen,
    isFilterablePathogenEnabled() ? pathogenCodeDisplays.map(formatCodeDisplayToDesignationOption) : []
  );
};
