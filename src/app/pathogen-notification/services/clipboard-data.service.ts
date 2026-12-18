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

import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { merge } from 'lodash-es';
import { NGXLogger } from 'ngx-logger';
import { CodeDisplay, NotificationLaboratoryCategory, PathogenData } from '../../../api/notification';
import { formatCodeDisplayToDisplay, germanToIsoFormat, parseSalutation } from '../legacy/common-utils';
import { transformPathogenTestToPathogenForm } from '../utils/data-transformation';
import { addContact, ANONYMOUS_PERSON_RULES, ClipboardRules, FACILITY_RULES, ifValidOption, NOMINAL_PERSON_RULES } from './core/clipboard-constants';
import { REPORT_STATUS_OPTION_LIST, RESULT_OPTION_LIST } from '../legacy/formly-options-lists';
import { NotificationType } from '../common/routing-helper';
import { isFollowUpNotification } from '../utils/pathogen-notification-mapper';
import { PathogenFormModel } from '../legacy/models/pathogen-form-model';

@Injectable({
  providedIn: 'root',
})
export class ClipboardDataService {
  private pathogenData: PathogenData;
  pathogenCodeDisplays: CodeDisplay[] = [];

  public readonly dialog = inject(MatDialog);
  protected readonly logger = inject(NGXLogger);

  SUBMITTING_FACILITY_RULES: ClipboardRules = {
    'S.name': value => ({ submittingFacility: { facilityInfo: { institutionName: value } } }),
    'S.type': value => ({ submittingFacility: { facilityInfo: { departmentName: value } } }),
    'S.street': value => ({
      submittingFacility: { address: { street: value } },
    }),
    'S.houseNumber': value => ({
      submittingFacility: { address: { houseNumber: value } },
    }),
    'S.zip': value => ({ submittingFacility: { address: { zip: value } } }),
    'S.city': value => ({
      submittingFacility: { address: { city: value } },
    }),
    'S.country': value => ({
      submittingFacility: { address: { country: value } },
    }),
    'S.salutation': value => {
      const fromClipboard = parseSalutation(value);
      return { submittingFacility: { contact: { salutation: fromClipboard } } };
    },
    'S.prefix': value => ({ submittingFacility: { contact: { prefix: value } } }),
    'S.given': value => ({
      submittingFacility: { contact: { firstname: value } },
    }),
    'S.family': value => ({
      submittingFacility: { contact: { lastname: value } },
    }),
    'S.phone': (value, model) => ({
      submittingFacility: {
        contacts: addContact('phone', value, model?.submittingFacility?.contacts || []),
      },
    }),
    'S.email': (value, model) => ({
      submittingFacility: {
        contacts: addContact('email', value, model?.submittingFacility?.contacts || []),
      },
    }),
    'S.phone2': (value, model) => ({
      submittingFacility: {
        contacts: addContact('phone', value, model?.submittingFacility?.contacts || []),
      },
    }),
  };

  DIAGNOSTIC_CLIPBOARD_RULES: ClipboardRules = this.getDiagnosticClipboardRules();

  private getDiagnosticClipboardRules(pathogenData?: PathogenData): ClipboardRules {
    return {
      'T.pathogen': value => {
        const data = pathogenData ?? this.pathogenData;
        return data?.answerSet?.some(cd => cd.code === value)
          ? { notificationCategory: { pathogen: { display: this.augmentDisplay(value, 'answerSet', data), code: value } } }
          : {};
      },
      'T.interpretation': value =>
        ifValidOption(RESULT_OPTION_LIST, value, result => ({
          pathogenDTO: { specimenList: [{ specimenDTO: { methodPathogenList: [{ result }] } }] },
        })),
      'T.reportStatus': value => ifValidOption(REPORT_STATUS_OPTION_LIST, value, reportStatus => ({ notificationCategory: { reportStatus } })),
      'T.interpretationText': value => ({ notificationCategory: { interpretation: value } }),
      'T.reference': value => ({ notificationCategory: { notificationIdReference: this.extractNotificationIdReferenceFromEnum(value) } }),
      'T.relatesTo': value => ({ notificationCategory: { initialNotificationId: value } }),
      'T.serviceRequest': value => ({ notificationCategory: { laboratoryOrderId: value } }),
      'T.collectedDate': value => ({ pathogenDTO: { specimenList: [{ specimenDTO: { extractionDate: germanToIsoFormat(value) } }] } }),
      'T.receivedDate': value => ({ pathogenDTO: { specimenList: [{ specimenDTO: { receivedDate: germanToIsoFormat(value) } }] } }),
      'T.material': value => ({
        pathogenDTO: { specimenList: [{ specimenDTO: { material: this.augmentDisplay(value, 'materials', pathogenData) } }] },
      }),
      'T.method': value => ({
        pathogenDTO: { specimenList: [{ specimenDTO: { methodPathogenList: [{ method: this.augmentDisplay(value, 'methods', pathogenData) }] } }] },
      }),
      'T.analyt': value => {
        const data = pathogenData ?? this.pathogenData;
        return data?.substances?.some(cd => cd.code === value)
          ? {
              pathogenDTO: {
                specimenList: [{ specimenDTO: { methodPathogenList: [{ analyt: { display: this.augmentDisplay(value, 'substances', data), code: value } }] } }],
              },
            }
          : {};
      },
    };
  }

  /**
   * Maps parsed clipboard entries to a form model without fetching reference data or updating the active form.
   * Unlike the legacy two-pass import, this method does not emit backend-loading signals or collect mapping problems.
   *
   * @param data Clipboard keys (N.*, S.*, P.*, T.*) and their values. Empty values and unknown keys are ignored.
   * @param notificationType Selects nominal or anonymous person rules and notification-specific reference handling.
   * @param pathogenData Reference value sets for resolving diagnostic codes; required when diagnostic code entries are present.
   * @returns The mapped form data for the caller to apply. Contact fields absent from the clipboard are omitted.
   * Dates are normalized to ISO format; anonymous birth dates retain month/year precision.
   * @throws If diagnostic codes lack reference data or a mapping rule fails. Errors propagate to the caller.
   */
  async mapClipboardData(data: Map<string, string>, notificationType: NotificationType, pathogenData?: PathogenData): Promise<PathogenFormModel> {
    if (!pathogenData && ['T.pathogen', 'T.material', 'T.method', 'T.analyt'].some(key => data.get(key))) {
      throw new Error('Clipboard diagnostic codes require a selected notification category.');
    }
    const anonymous = isFollowUpNotification(notificationType) || notificationType === NotificationType.AnonymousNotification7_3;
    const rules = {
      ...FACILITY_RULES,
      ...this.SUBMITTING_FACILITY_RULES,
      ...(anonymous ? ANONYMOUS_PERSON_RULES : NOMINAL_PERSON_RULES),
      ...this.getDiagnosticClipboardRules(pathogenData),
    };
    if (notificationType === NotificationType.FollowUpNotification7_1) {
      // Do not import the initial notification reference from T.relatesTo for 7.1 follow-ups.
      delete rules['T.relatesTo'];
    }

    const model = {};
    // Rules can depend on previously mapped values (e.g. when appending contacts), so await them in entry order.
    for (const [key, value] of data) {
      const rule = rules[key];
      if (value && rule) {
        merge(model, await rule(value, model));
      }
    }
    const form: PathogenFormModel = transformPathogenTestToPathogenForm(model);
    // Remove contact defaults introduced by transformation so a partial import does not overwrite existing contacts.
    this.removeContactsMissingFromClipboard(form, data);
    if ([...data.keys()].some(key => key.startsWith('S.')) && form.submittingFacility) {
      // Explicit submitter data must not be replaced by copying the notifier's address.
      form.submittingFacility.copyAddressCheckBox = false;
    }
    return form;
  }

  private removeContactsMissingFromClipboard(form: PathogenFormModel, data: Map<string, string>): void {
    const contactSteps = [
      { step: form.notifierFacility, prefix: 'N.' },
      { step: form.submittingFacility, prefix: 'S.' },
      { step: form.notifiedPerson, prefix: 'P.' },
    ];
    for (const { step, prefix } of contactSteps) {
      if (!step || !('contacts' in step) || !step.contacts || Array.isArray(step.contacts)) continue;
      if (!data.get(`${prefix}phone`) && !data.get(`${prefix}phone2`)) delete step.contacts.phoneNumbers;
      if (!data.get(`${prefix}email`) && !data.get(`${prefix}email2`)) delete step.contacts.emailAddresses;
    }
  }

  private extractNotificationIdReferenceFromEnum(value: string): string {
    switch (value) {
      case 'NONE':
        return NotificationLaboratoryCategory.NotificationIdReferenceEnum.NoReference;
      case 'OWN':
        return NotificationLaboratoryCategory.NotificationIdReferenceEnum.RelatesToOwnFacility;
      case 'OTHER':
        return NotificationLaboratoryCategory.NotificationIdReferenceEnum.RelatesToOtherFacility;
    }
    return undefined;
  }

  setPathogenData(pathogenData: PathogenData) {
    this.pathogenData = pathogenData;
  }

  async fillModel(rules: ClipboardRules, keyValuePairs: string[][], model: any = {}): Promise<string[]> {
    const problems: string[] = [];
    for (const [key, value] of keyValuePairs) {
      if (value === '') continue;
      if (value === undefined) {
        problems.push(`PT_4713 Falsche Syntax nahe: ${key}`);
        continue;
      }
      const rule = rules[key];
      if (!rule) {
        problems.push(`PT_4714 Ungültiger Parametername: ${key}`);
        continue;
      }
      const promiseOrStruct = rule(value, model);
      if (this.isPromise(promiseOrStruct)) {
        try {
          const struct = await promiseOrStruct;
          merge(model, struct);
        } catch (err) {
          problems.push(`Error processing rule for key ${key}: ${err}`);
        }
      } else {
        merge(model, promiseOrStruct);
      }
    }
    return problems;
  }

  private isPromise(val: any | Promise<any>): val is Promise<any> {
    return val && (val as Promise<any>).then !== undefined;
  }

  augmentDisplay(
    code: string,
    valueSetName: 'materials' | 'methods' | 'answerSet' | 'substances' | 'resistances' | 'resistanceGenes',
    pathogenData = this.pathogenData
  ): string {
    if (pathogenData) {
      const codeDisplays = pathogenData[valueSetName];
      if (!codeDisplays) throw new Error(`PT_4711_no-valueset: ${valueSetName}`);
      const cd: CodeDisplay | undefined = codeDisplays.find(cd => cd.code === code);
      if (!cd) {
        this.logger.error(`PT_4712_invalid_code: "${code}" in valueSet "${valueSetName}"`);
        return '';
      }
      return formatCodeDisplayToDisplay(cd);
    }
    this.logger.error('PathogenData is undefined');
    return '';
  }
}
