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

import { CodeDisplay, ContactPointInfo } from '../../../../api/notification';
import { CURRENT_ADDRESS_TYPE_OPTION_LIST, RESIDENCE_ADDRESS_TYPE_OPTION_LIST } from '../../legacy/formly-options-lists';
import { findCodeDisplayByCodeValue, formatCodeDisplayToDisplay, germanToIsoFormat, parseGender, parseSalutation } from '../../legacy/common-utils';

// Fields with a fixed option list ignore clipboard values that are not one of the options
export const ifValidOption = (options: { value: string }[], value: string, toModel: (value: string) => object): object =>
  options.some(option => option.value === value) ? toModel(value) : {};

export type ClipboardRules = Record<string, (key: string, partialModel: any) => any | Promise<any>>;

export function addContact(contactType: ContactPointInfo.ContactTypeEnum, value: string, contacts: ContactPointInfo[]): ContactPointInfo[] {
  if (contacts.some(c => c.contactType === contactType && c.value === value)) return contacts;
  return [...contacts, { contactType, value }].filter(c => c.contactType !== contactType || c.value);
}

export const initialModelForClipboard = (pathogenValueFromClipboard: string, pathogenCodeDisplays: CodeDisplay[]) => {
  let notifiablePathogen = '';
  if (pathogenValueFromClipboard) {
    notifiablePathogen = formatCodeDisplayToDisplay(findCodeDisplayByCodeValue(pathogenCodeDisplays, pathogenValueFromClipboard));
  }
  return {
    pathogen: pathogenValueFromClipboard,
    notificationCategory: {
      federalState: 'DE-BW',
      notifiablePathogen: notifiablePathogen,
    },
    pathogenDTO: {
      codeDisplay: findCodeDisplayByCodeValue(pathogenCodeDisplays, pathogenValueFromClipboard),
      specimenList: [{}],
    },
  };
};

const getNotifierFacilityContactsEmail = (value: string, model: any) => {
  return {
    notifierFacility: {
      contacts: addContact('email', value, model?.notifierFacility?.contacts ? model.notifierFacility.contacts : []),
    },
  };
};

const getNotifierFacilityContactsPhone = (value: string, model: any) => {
  return {
    notifierFacility: {
      contacts: addContact('phone', value, model?.notifierFacility?.contacts ? model.notifierFacility.contacts : []),
    },
  };
};

const getNotifiedPersonContactEmail = (value: string, model: any) => {
  return {
    notifiedPerson: {
      contacts: addContact('email', value, model?.notifiedPerson?.contacts ? model.notifiedPerson.contacts : []),
    },
  };
};

const getNotifiedPersonContactsPhone = (value: string, model: any) => {
  return {
    notifiedPerson: {
      contacts: addContact('phone', value, model?.notifiedPerson?.contacts ? model.notifiedPerson.contacts : []),
    },
  };
};

const getNotifiedPersonAnonymousBirthDate = (value: string) => {
  // Convert dd.mm.yyyy format to mm.yyyy
  const parts = value.split('.');
  const formattedDate = parts.length === 3 ? `${parts[1]}.${parts[2]}` : value;

  return {
    notifiedPerson: { info: { birthDate: germanToIsoFormat(formattedDate) } },
  };
};

const getNotifiedPersonAnonymousZip = (value: string) => {
  // If zip is over 3 digits, shorten it to the first three digits
  const shortenedZip = value.length > 3 ? value.substring(0, 3) : value;

  return { notifiedPerson: { residenceAddress: { zip: shortenedZip } } };
};

export const FACILITY_RULES: ClipboardRules = {
  'F.name': value => ({
    notifierFacility: { facilityInfo: { institutionName: value } },
  }),
  'F.bsnr': value => ({
    notifierFacility: { facilityInfo: { existsBsnr: true, bsnr: value } },
  }),
  'F.street': value => ({ notifierFacility: { address: { street: value } } }),
  'F.houseNumber': value => ({
    notifierFacility: { address: { houseNumber: value } },
  }),
  'F.zip': value => ({ notifierFacility: { address: { zip: value } } }),
  'F.city': value => ({ notifierFacility: { address: { city: value } } }),

  'N.salutation': async value => {
    const fromClipboard = parseSalutation(value);
    return { notifierFacility: { contact: { salutation: fromClipboard } } };
  },
  'N.prefix': value => ({ notifierFacility: { contact: { prefix: value } } }),
  'N.given': value => ({
    notifierFacility: { contact: { firstname: value } },
  }),
  'N.family': value => ({
    notifierFacility: { contact: { lastname: value } },
  }),
  'N.phone': (value, model) => getNotifierFacilityContactsPhone(value, model),
  'N.email': (value, model) => getNotifierFacilityContactsEmail(value, model),
  'N.phone2': (value, model) => getNotifierFacilityContactsPhone(value, model),
  'N.email2': (value, model) => getNotifierFacilityContactsEmail(value, model),
};

export const NOMINAL_PERSON_RULES: ClipboardRules = {
  // piggybacking on fillModels error detection here, we don't really need a promise
  'P.gender': async value => {
    const fromClipboard = parseGender(value);
    return { notifiedPerson: { info: { gender: fromClipboard } } };
  },
  'P.given': value => ({ notifiedPerson: { info: { firstname: value } } }),
  'P.family': value => ({ notifiedPerson: { info: { lastname: value } } }),
  'P.birthDate': value => ({
    notifiedPerson: { info: { birthDate: germanToIsoFormat(value) } },
  }),
  'P.phone': (value, model) => getNotifiedPersonContactsPhone(value, model),
  'P.email': (value, model) => getNotifiedPersonContactEmail(value, model),
  'P.phone2': (value, model) => getNotifiedPersonContactsPhone(value, model),
  'P.email2': (value, model) => getNotifiedPersonContactEmail(value, model),
  'P.r.type': value => ifValidOption(RESIDENCE_ADDRESS_TYPE_OPTION_LIST, value, addressType => ({ notifiedPerson: { residenceAddress: { addressType } } })),
  'P.r.street': value => ({ notifiedPerson: { residenceAddress: { street: value } } }),
  'P.r.houseNumber': value => ({ notifiedPerson: { residenceAddress: { houseNumber: value } } }),
  'P.r.zip': value => ({ notifiedPerson: { residenceAddress: { zip: value } } }),
  'P.r.city': value => ({ notifiedPerson: { residenceAddress: { city: value } } }),
  'P.r.country': value => ({ notifiedPerson: { residenceAddress: { country: value } } }),
  'P.c.type': value => ifValidOption(CURRENT_ADDRESS_TYPE_OPTION_LIST, value, addressType => ({ notifiedPerson: { currentAddress: { addressType } } })),
  'P.c.name': value => ({ notifiedPerson: { currentAddress: { additionalInfo: value } } }),
  'P.c.street': value => ({ notifiedPerson: { currentAddress: { street: value } } }),
  'P.c.houseNumber': value => ({ notifiedPerson: { currentAddress: { houseNumber: value } } }),
  'P.c.zip': value => ({ notifiedPerson: { currentAddress: { zip: value } } }),
  'P.c.city': value => ({ notifiedPerson: { currentAddress: { city: value } } }),
  'P.c.country': value => ({ notifiedPerson: { currentAddress: { country: value } } }),
};

export const ANONYMOUS_PERSON_RULES: ClipboardRules = {
  'P.gender': async value => {
    const fromClipboard = parseGender(value);
    return { notifiedPerson: { info: { gender: fromClipboard } } };
  },
  'P.birthDate': value => getNotifiedPersonAnonymousBirthDate(value),
  'P.r.zip': value => getNotifiedPersonAnonymousZip(value),
  'P.r.country': value => ({ notifiedPerson: { residenceAddress: { country: value } } }),
};
