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

import { FormlyFieldConfig } from '@ngx-formly/core';
import { FormlyConstants } from '@gematik/demis-portal-core-library';

export function findFieldByKey(fields: FormlyFieldConfig[] | undefined, key: string): FormlyFieldConfig | undefined {
  for (const field of fields ?? []) {
    if (field.key === key) {
      return field;
    }
    const nested = findFieldByKey(field.fieldGroup, key);
    if (nested) {
      return nested;
    }
  }
  return undefined;
}

export const requiredFieldsHintTemplate = `<p class="demis-form-required-fields-hint" role="note" aria-label="Hinweis: Felder mit Stern sind Pflichtangaben">Felder mit * sind Pflichtangaben</p>`;

export const formlyRequiredFieldsHint = (): FormlyFieldConfig => ({
  className: FormlyConstants.LAYOUT_FULL_LINE,
  template: `<div class="demis-form-required-fields-hint-row">${requiredFieldsHintTemplate}</div>`,
});
