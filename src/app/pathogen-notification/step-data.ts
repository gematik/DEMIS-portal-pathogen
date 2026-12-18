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

import { ProcessStep } from '@gematik/demis-portal-core-library';
import { PathogenNotificationService } from './pathogen-notification.service';
import { PathogenConstants } from './common/constants';

/** Single source of truth for the steps, in workflow order. */
export const STEP_DEFINITIONS = [
  { key: 'notifierFacility', label: PathogenConstants.MELDENDE_PERSON, group: 'notifierFacilityGroup' },
  { key: 'submittingFacility', label: PathogenConstants.EINSENDENDE_PERSON, group: 'submittingFacilityGroup' },
  { key: 'notifiedPerson', label: PathogenConstants.BETROFFENE_PERSON, group: 'notifiedPersonGroup' },
  { key: 'notificationCategory', label: PathogenConstants.MELDETATBESTAND, group: 'notificationCategoryGroup' },
  { key: 'pathogenDTO', label: PathogenConstants.DIAGNOSTIK, group: 'pathogenDTOGroup' },
] as const;

export type StepDefinition = (typeof STEP_DEFINITIONS)[number];
export type StepKey = StepDefinition['key'];

export function getStepData(notificationService: PathogenNotificationService): ProcessStep[] {
  return STEP_DEFINITIONS.map(({ key, label, group }) => ({ key, label, control: notificationService[group] }));
}
