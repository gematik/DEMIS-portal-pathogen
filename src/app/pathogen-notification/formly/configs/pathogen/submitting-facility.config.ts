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
import { addressFormConfigFields } from '../../../legacy/formly/configs/reusable/address.config';
import { CodeDisplay } from '../../../../../api/notification';
import { formlyRequiredFieldsHint } from '../../../legacy/formly/configs/reusable/commons';
import { FormlyConstants, formlyInputField, formlyRow } from '@gematik/demis-portal-core-library';
import { TEXT_MAX_LENGTH } from '../../../legacy/common-utils';
import { practitionerInfoFormConfigFields } from '../../../legacy/formly/configs/reusable/practitioner-info.config';
import { contactsFormConfigFields } from '../../../legacy/formly/configs/reusable/contacts.config';

export const COPY_ADDRESS_APPLIED_ANNOUNCEMENT = 'Daten aus „Meldende Person“ übernommen.';
export const COPY_ADDRESS_REMOVED_ANNOUNCEMENT = 'Übernommene Daten entfernt.';

export const submittingFacilityFields = (countryCodeDisplays: CodeDisplay[], onCopyAddressChange?: (field: FormlyFieldConfig) => void): FormlyFieldConfig[] => {
  return [
    formlyRequiredFieldsHint(),
    {
      className: '',
      template: '<h2>Einrichtung</h2>',
    },
    {
      key: 'copyAddressCheckBox',
      id: 'copyAddressCheckBox',
      type: 'checkbox',
      defaultValue: false,
      props: {
        indeterminate: false,
        label: 'Einrichtung und Ansprechperson aus Formularbereich "Meldende Person" übernehmen',
        required: false,
        change: field => {
          onCopyAddressChange?.(field);
        },
      },
    },
    {
      id: 'facilityInfo',
      key: 'facilityInfo',
      fieldGroup: [
        formlyRow([
          formlyInputField({
            key: 'institutionName',
            className: FormlyConstants.COLMD12,
            props: {
              label: 'Name der Einrichtung',
              maxLength: TEXT_MAX_LENGTH,
              required: true,
            },
          }),
        ]),
        formlyRow([
          formlyInputField({
            key: 'departmentName',
            className: FormlyConstants.COLMD12,
            props: {
              label: 'Stationsname (bei Krankenhäusern)',
              maxLength: TEXT_MAX_LENGTH,
              required: false,
            },
          }),
        ]),
      ],
    },
    {
      className: '',
      template: '<h2>Adresse</h2>',
    },
    {
      key: 'address',
      fieldGroupClassName: FormlyConstants.ROW,
      fieldGroup: addressFormConfigFields(countryCodeDisplays, true, true),
    },
    {
      className: '',
      template: '<h2>Ansprechperson (Einsender) </h2>',
    },
    ...practitionerInfoFormConfigFields(),
    { template: '<h2>Kontaktmöglichkeiten</h2>' },
    ...contactsFormConfigFields(true),
  ];
};
