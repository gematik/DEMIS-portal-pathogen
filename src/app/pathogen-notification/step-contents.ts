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

import { createStepContent, StepContent } from '@gematik/demis-portal-core-library';
import { FormStepComponent, FormStepConfig } from './form-step/form-step.component';
import { NotificationCategoryComponent } from './notification-category/notification-category.component';
import { PathogenNotificationService } from './pathogen-notification.service';
import { STEP_DEFINITIONS, StepKey } from './step-data';

type FormStepOptions = Pick<FormStepConfig, 'model' | 'fields'> &
  Partial<Pick<FormStepConfig, 'onModelChange' | 'sectionId' | 'headlineId' | 'showBack' | 'showNext'>>;

/** Creates the content of every step, keyed by the step key of STEP_DEFINITIONS. */
export function getStepContents(service: PathogenNotificationService): Record<StepKey, StepContent> {
  const formStep = (key: StepKey, options: FormStepOptions): StepContent => {
    const { label, group } = STEP_DEFINITIONS.find(definition => definition.key === key);
    return createStepContent({
      component: FormStepComponent,
      inputData: { title: label, group: service[group], showBack: true, showNext: true, ...options },
    });
  };

  return {
    notifierFacility: formStep('notifierFacility', {
      model: service.notifierFacilityModel,
      fields: service.notifierFacilityFields,
      onModelChange: () => service.handleNotifierFacilityChange(),
      showBack: false,
    }),
    submittingFacility: formStep('submittingFacility', {
      model: service.submittingFacilityModel,
      fields: service.submitterFacilityFields,
      onModelChange: () => service.updateCurrentAddressFromSubmittingFacility(),
    }),
    notifiedPerson: formStep('notifiedPerson', {
      model: service.notifiedPersonModel,
      fields: service.notifiedPersonFields,
      onModelChange: () => service.updateCurrentAddressFromSubmittingFacility(),
    }),
    notificationCategory: createStepContent({ component: NotificationCategoryComponent }),
    pathogenDTO: formStep('pathogenDTO', {
      model: service.pathogenModel,
      fields: service.diagnosticFormFields,
      sectionId: 'pathogen-diagnostic-section-header',
      headlineId: 'pathogen-diagnostic-headline',
      showNext: false,
    }),
  };
}
