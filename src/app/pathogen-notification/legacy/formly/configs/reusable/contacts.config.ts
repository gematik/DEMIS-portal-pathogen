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
import { ContactPointInfo } from '../../../../../../api/notification';
import { EMAIL_MAX_LENGTH, PHONE_MAX_LENGTH } from '../../../common-utils';
import { FormlyConstants } from '@gematik/demis-portal-core-library';
import ContactTypeEnum = ContactPointInfo.ContactTypeEnum;

export const contactsFormConfigFields: (needsContact: boolean) => FormlyFieldConfig[] = needsContact => [
  {
    className: FormlyConstants.LAYOUT_HEADER,
    template: `<p id='kontakt-hinweis'>Bitte geben Sie mindestens eine Kontaktmöglichkeit an.</p>`,
    props: { safeHtml: true },
    expressions: { hide: () => !needsContact },
  },
  {
    key: 'contacts',
    fieldGroup: [
      {
        key: 'phoneNumbers',
        id: 'phoneNumbers',
        type: 'repeater',
        wrappers: ['validation'],
        props: {
          addButtonLabel: 'Telefonnummer hinzufügen',
        },
        expressions: {
          'props.required': needsContact ? (field: FormlyFieldConfig) => field.form?.get('emailAddresses')?.value.length === 0 : () => false,
        },
        defaultValue: needsContact ? [{}] : undefined,
        fieldArray: {
          className: FormlyConstants.COLMD12,
          fieldGroupClassName: undefined,
          fieldGroup: [
            {
              key: 'contactType',
              defaultValue: ContactTypeEnum.Phone,
            },
            {
              className: 'flex-grow-1',
              type: 'input',
              id: 'phoneNo', // keep for Tests
              key: 'value',
              defaultValue: '',
              props: {
                label: 'Telefonnummer',
                description: 'Erwartet wird eine Telefonnummer, die mit 0 oder + beginnt.',
                maxLength: PHONE_MAX_LENGTH,
                required: true,
                id: 'phoneNo',
              },
              validators: {
                validation: ['phoneValidator'],
              },
            },
          ],
        },
      },
      {
        id: 'emailAddresses',
        key: 'emailAddresses',
        type: 'repeater',
        wrappers: ['validation'],
        props: {
          addButtonLabel: 'E-Mail-Adresse hinzufügen',
        },
        expressions: {
          'props.required': needsContact ? (field: FormlyFieldConfig) => field.form?.get('phoneNumbers')?.value.length === 0 : () => false,
        },
        defaultValue: needsContact ? [{}] : undefined,
        fieldArray: {
          className: FormlyConstants.COLMD12,
          fieldGroupClassName: undefined,
          fieldGroup: [
            {
              key: 'contactType',
              defaultValue: ContactTypeEnum.Email,
            },
            {
              className: 'flex-grow-1',
              type: 'input',
              id: 'email', // keep for Tests
              key: 'value',
              defaultValue: '',
              props: {
                label: 'E-Mail-Adresse',
                required: true,
                maxLength: EMAIL_MAX_LENGTH,
              },
              validators: {
                validation: ['emailValidator'],
              },
            },
          ],
        },
      },
    ],
  },
];
