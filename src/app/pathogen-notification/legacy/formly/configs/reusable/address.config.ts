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
import { AddressType, CodeDisplay } from '../../../../../../api/notification';
import {
  GERMANY_COUNTRY_CODE,
  getDesignationValueIfAvailable,
  mapCodeDisplaysToOptionList,
  ZIP_GERMANY_MAX_LENGTH,
  ZIP_GERMANY_MIN_LENGTH,
  ZIP_INTERNATIONAL_MAX_LENGTH,
  ZIP_INTERNATIONAL_MIN_LENGTH,
} from '../../../common-utils';

import { filterableSelectField, formlyInputField, formlyRow, FormlyConstants, SelectOption } from '@gematik/demis-portal-core-library';
import { CURRENT_ADDRESS_ID } from './notified-person.config';
import { isFilterablePathogenEnabled } from '../../../../utils/pathogen-notification-mapper';

export const addressFormConfigFields = (
  countryCodeDisplays: CodeDisplay[],
  required: boolean,
  allowInternationalZip: boolean,
  idPrefix = '',
  countryDisabled = false
) => [
  {
    id: 'currentAddressInstitutionName',
    key: 'additionalInfo',
    className: FormlyConstants.COLMD12,
    type: 'input',
    props: {
      required: true,
    },
    expressions: {
      hide: (ffc: FormlyFieldConfig) =>
        idPrefix != CURRENT_ADDRESS_ID ||
        !getCurrentAddressType(ffc) ||
        getCurrentAddressType(ffc) === AddressType.PrimaryAsCurrent ||
        getCurrentAddressType(ffc) === AddressType.Current,
      'props.label': (ffc: FormlyFieldConfig) =>
        getCurrentAddressType(ffc) === AddressType.SubmittingFacility ? 'Name der Einrichtung' : 'Name der Einrichtung / Unterkunft',
      'props.disabled': (ffc: FormlyFieldConfig) => getCurrentAddressType(ffc) === AddressType.SubmittingFacility,
    },
    validators: {
      validation: ['nonBlankValidator', 'textValidator'],
    },
  },
  formlyInputField({
    id: `${idPrefix}street`,
    key: `street`,
    className: FormlyConstants.COLMD9,
    props: {
      label: 'Straße',
      required: required,
    },
    validators: ['streetValidator', 'nonBlankValidator'],
  }),
  formlyInputField({
    id: `${idPrefix}houseNumber`,
    key: 'houseNumber',
    className: FormlyConstants.COLMD3,
    props: {
      maxLength: 10,
      label: 'Hausnummer',
      required: required,
    },
    validators: ['houseNumberValidator'],
  }),
  formlyInputField({
    id: `${idPrefix}zip`,
    key: 'zip',
    className: FormlyConstants.COLMD3,
    props: {
      maxLength: allowInternationalZip ? ZIP_INTERNATIONAL_MAX_LENGTH : ZIP_GERMANY_MAX_LENGTH,
      minLength: allowInternationalZip ? ZIP_INTERNATIONAL_MIN_LENGTH : ZIP_GERMANY_MIN_LENGTH,
      label: 'Postleitzahl',
      description: allowInternationalZip
        ? 'Erwartet werden mindestens 3 Zeichen, davon mindestens eine Ziffer.'
        : 'Erwartet wird eine 5-stellige Postleitzahl.',
      required: true,
    },
    validators: [allowInternationalZip ? 'internationalZipValidator' : 'germanZipValidator'],
  }),
  formlyInputField({
    id: `${idPrefix}city`,
    key: 'city',
    className: FormlyConstants.COLMD9,
    props: {
      label: 'Stadt',
      required: required,
    },
  }),
  // TODO remove legacy select with removal of FEATURE_FLAG_FILTERABLE_PATHOGEN
  isFilterablePathogenEnabled()
    ? filterableCountryField(`${idPrefix}country`, FormlyConstants.COLMD12, countryCodeDisplays, {
        required: true,
        disabled: countryDisabled,
      })
    : {
        id: `${idPrefix}country`,
        key: 'country',
        className: FormlyConstants.COLMD12,
        type: 'select',
        defaultValue: GERMANY_COUNTRY_CODE,
        props: {
          label: 'Land',
          required: true,
          disabled: countryDisabled,
          options: countryCodeDisplays.map(value => {
            return { value: value.code, label: getDesignationValueIfAvailable(value) };
          }),
        },
      },
];

const filterableCountryField = (
  id: string,
  className: string,
  countryCodeDisplays: CodeDisplay[],
  { required, disabled }: { required: boolean; disabled: boolean }
): FormlyFieldConfig => {
  const options = mapCodeDisplaysToOptionList(countryCodeDisplays);
  const defaultValue = options.find(option => option.value === GERMANY_COUNTRY_CODE);
  return {
    ...filterableSelectField<SelectOption>({
      id,
      key: 'country',
      label: 'Land',
      options,
      required,
      disabled,
      clearable: !disabled,
      ...(defaultValue && { defaultValue }),
    }),
    className,
  };
};

export const addressFormPanelConfigFields = (countryCodeDisplays: CodeDisplay[], required: boolean, idPrefix: string, addressType: AddressType) =>
  [
    formlyRow([
      formlyInputField({
        id: `${idPrefix}street`,
        key: 'street',
        className: 'col-md-9',
        props: {
          label: 'Straße',
          required: required,
        },
        validators: ['streetValidator', 'nonBlankValidator'],
      }),
      formlyInputField({
        id: `${idPrefix}houseNumber`,
        key: 'houseNumber',
        className: FormlyConstants.COLMD3,
        props: {
          maxLength: 10,
          label: 'Hausnummer',
          required: required,
        },
        validators: ['houseNumberValidator'],
      }),
    ]),
    formlyRow([
      formlyInputField({
        id: `${idPrefix}zip`,
        key: 'zip',
        className: FormlyConstants.COLMD3,
        props: {
          minLength: ZIP_INTERNATIONAL_MIN_LENGTH,
          maxLength: ZIP_INTERNATIONAL_MAX_LENGTH,
          label: 'Postleitzahl',
          required: required,
        },
        validators: ['internationalZipValidator'],
      }),
      formlyInputField({
        id: `${idPrefix}city`,
        key: 'city',
        className: 'col-md-9',
        props: {
          label: 'Stadt',
          required: required,
        },
      }),
      {
        key: 'addressType',
        defaultValue: addressType,
      },
    ]),
    formlyRow(
      [
        // TODO remove legacy select with removal of FEATURE_FLAG_FILTERABLE_PATHOGEN
        isFilterablePathogenEnabled()
          ? filterableCountryField(`${idPrefix}country`, 'col-md-12', countryCodeDisplays, { required, disabled: required })
          : {
              id: `${idPrefix}country`,
              key: 'country',
              className: 'col-md-12',
              type: 'select',
              defaultValue: GERMANY_COUNTRY_CODE,
              props: {
                label: 'Land',
                required: required,
                disabled: required,
                options: countryCodeDisplays.map(value => {
                  return { value: value.code, label: getDesignationValueIfAvailable(value) };
                }),
              },
            },
      ],
      undefined,
      'row margin-right-exp-label-correction'
    ),
  ] as FormlyFieldConfig[];

export const getCurrentAddressType = (ffc: FormlyFieldConfig) => {
  return ffc.parent.parent.fieldGroup.find(f => f.key === 'currentAddressType')?.formControl?.value;
};
