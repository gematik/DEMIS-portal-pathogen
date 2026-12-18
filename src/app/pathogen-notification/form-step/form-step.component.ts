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

import { Component } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { StepContentComponent } from '@gematik/demis-portal-core-library';
import { FormlyFieldConfig } from '@ngx-formly/core';
import { NotificationStepActionsComponent } from '../notification-step-actions/notification-step-actions.component';
import { NotificationStepFormComponent } from '../notification-step-form/notification-step-form.component';

export interface FormStepConfig {
  title: string;
  group: FormGroup;
  /** Read lazily so the step always renders the current model and fields of the service. */
  model: () => object;
  fields: () => FormlyFieldConfig[];
  onModelChange?: () => void;
  sectionId?: string;
  headlineId?: string;
  showBack: boolean;
  showNext: boolean;
}

@Component({
  selector: 'app-form-step',
  imports: [NotificationStepFormComponent, NotificationStepActionsComponent],
  templateUrl: './form-step.component.html',
})
export class FormStepComponent extends StepContentComponent<FormStepConfig> {}
