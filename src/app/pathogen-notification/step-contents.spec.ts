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

import { signal } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormlyFieldConfig } from '@ngx-formly/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PathogenConstants } from './common/constants';
import { FormStepComponent, FormStepConfig } from './form-step/form-step.component';
import { NotificationCategoryComponent } from './notification-category/notification-category.component';
import { PathogenNotificationService } from './pathogen-notification.service';
import { getStepContents } from './step-contents';
import { STEP_DEFINITIONS } from './step-data';

describe('getStepContents', () => {
  let service: PathogenNotificationService;
  const handleNotifierFacilityChange = vi.fn();
  const updateCurrentAddressFromSubmittingFacility = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    service = {
      notifierFacilityGroup: new FormGroup({}),
      submittingFacilityGroup: new FormGroup({}),
      notifiedPersonGroup: new FormGroup({}),
      notificationCategoryGroup: new FormGroup({}),
      pathogenDTOGroup: new FormGroup({}),
      notifierFacilityModel: signal({}),
      submittingFacilityModel: signal({}),
      notifiedPersonModel: signal({}),
      pathogenModel: signal({}),
      notifierFacilityFields: signal<FormlyFieldConfig[]>([]),
      submitterFacilityFields: signal<FormlyFieldConfig[]>([]),
      notifiedPersonFields: signal<FormlyFieldConfig[]>([]),
      diagnosticFormFields: signal<FormlyFieldConfig[]>([]),
      handleNotifierFacilityChange,
      updateCurrentAddressFromSubmittingFacility,
    } as unknown as PathogenNotificationService;
  });

  it('returns content for every step definition', () => {
    expect(Object.keys(getStepContents(service))).toEqual(STEP_DEFINITIONS.map(step => step.key));
  });

  it('uses the notification category component only for the notification category step', () => {
    const contents = getStepContents(service);

    expect(contents.notificationCategory.component).toBe(NotificationCategoryComponent);
    for (const key of ['notifierFacility', 'submittingFacility', 'notifiedPerson', 'pathogenDTO'] as const) {
      expect(contents[key].component).toBe(FormStepComponent);
    }
  });

  it.each([
    ['notifierFacility', 'notifierFacilityGroup', 'notifierFacilityModel', 'notifierFacilityFields', PathogenConstants.MELDENDE_PERSON, false, true],
    ['submittingFacility', 'submittingFacilityGroup', 'submittingFacilityModel', 'submitterFacilityFields', PathogenConstants.EINSENDENDE_PERSON, true, true],
    ['notifiedPerson', 'notifiedPersonGroup', 'notifiedPersonModel', 'notifiedPersonFields', PathogenConstants.BETROFFENE_PERSON, true, true],
    ['pathogenDTO', 'pathogenDTOGroup', 'pathogenModel', 'diagnosticFormFields', PathogenConstants.DIAGNOSTIK, true, false],
  ] as const)('configures the %s form step', (key, group, model, fields, title, showBack, showNext) => {
    const config = getStepContents(service)[key].inputData as FormStepConfig;

    expect(config.title).toBe(title);
    expect(config.group).toBe(service[group]);
    expect(config.model()).toBe(service[model]());
    expect(config.fields()).toBe(service[fields]());
    expect(config.showBack).toBe(showBack);
    expect(config.showNext).toBe(showNext);
  });

  it('reads model and fields lazily', () => {
    const config = getStepContents(service).notifierFacility.inputData as FormStepConfig;
    const model = { institutionName: 'Replacement' };
    (service.notifierFacilityModel as ReturnType<typeof signal<object>>).set(model);

    expect(config.model()).toBe(model);
  });

  it('wires the model change handlers', () => {
    const contents = getStepContents(service);

    (contents.notifierFacility.inputData as FormStepConfig).onModelChange();
    expect(handleNotifierFacilityChange).toHaveBeenCalledOnce();

    (contents.submittingFacility.inputData as FormStepConfig).onModelChange();
    (contents.notifiedPerson.inputData as FormStepConfig).onModelChange();
    expect(updateCurrentAddressFromSubmittingFacility).toHaveBeenCalledTimes(2);
  });

  it('uses dedicated header IDs for the diagnostic step', () => {
    const config = getStepContents(service).pathogenDTO.inputData as FormStepConfig;

    expect(config.sectionId).toBe('pathogen-diagnostic-section-header');
    expect(config.headlineId).toBe('pathogen-diagnostic-headline');
  });
});
