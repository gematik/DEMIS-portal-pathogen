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

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RepeatComponent } from './repeat.component';
import { FieldArrayTypeConfig, FieldType, FieldTypeConfig, FormlyAttributes, FormlyFieldConfig, FormlyForm, provideFormlyCore } from '@ngx-formly/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { LiveAnnouncer } from '@angular/cdk/a11y';

describe('RepeatComponent', () => {
  let component: RepeatComponent;
  let fixture: ComponentFixture<RepeatComponent>;

  const fieldArrayTypeConfig: FieldArrayTypeConfig = {
    formControl: undefined,
    id: 'addresses',
    key: 'addresses',
    type: 'repeat',
    props: {
      addText: 'Adresse hinzufügen',
    },
    fieldArray: {
      fieldGroupClassName: 'd-flex flex-column',
      fieldGroup: [],
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, RepeatComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RepeatComponent);
    component = fixture.componentInstance;
    component.field = fieldArrayTypeConfig;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set ID name correctly', () => {
    const formlyField: FormlyFieldConfig = {
      fieldGroup: [{ id: 'test', type: 'input' }],
    } as any;
    const idName = component.setIdName('type', formlyField, 0, 'test');
    expect(idName).toBe('type-test_0');
    expect(formlyField.fieldGroup![0].id).toBe('test_0');
  });

  it('should set ID name correctly without optional id', () => {
    const formlyField: FormlyFieldConfig = {
      fieldGroup: [{ id: 'test', type: 'input' }],
    } as any;
    const idName = component.setIdName('type', formlyField, 0);
    expect(idName).toBe('type-undefined_0');
    expect(formlyField.fieldGroup![0].id).toBe('test_0');
  });

  it('should set add button ID name correctly', () => {
    const buttonName = 'Add Address';
    const buttonId = component.setAddButtonIdName(buttonName);
    expect(buttonId).toBe('btn-add-address');
  });

  it('should identify lonely fields correctly', () => {
    const formlyField = { parent: { model: [1] } } as any;
    expect(component.isLonely(formlyField)).toBe(true);
  });

  describe('getRemoveAriaLabel', () => {
    it('should use additionalHeader with index', () => {
      component.field.props = { addText: 'Adresse hinzufügen', additionalHeader: 'Diagnostik' };
      expect(component.getRemoveAriaLabel({ fieldGroup: [{ props: { label: 'Methode' } }] }, 1)).toBe('Diagnostik 2 entfernen');
    });

    it('should use itemLabel only when child label equals itemLabel', () => {
      component.field.props = { addText: 'Adresse hinzufügen', itemLabel: 'Probe' };
      expect(component.getRemoveAriaLabel({ fieldGroup: [{ props: { label: 'Probe' } }] }, 0)).toBe('Probe 1 entfernen');
    });

    it('should append dynamic child label when it differs from itemLabel', () => {
      component.field.props = { addText: 'Adresse hinzufügen', itemLabel: 'Probe' };
      const formlyField = { fieldGroup: [{ props: { label: 'Diagnostik aus Blut vom 01.12.2026' } }] };
      expect(component.getRemoveAriaLabel(formlyField, 0)).toBe('Probe 1: Diagnostik aus Blut vom 01.12.2026 entfernen');
    });

    it('should fall back to generic label', () => {
      component.field.props = { addText: 'Adresse hinzufügen' };
      expect(component.getRemoveAriaLabel({ fieldGroup: [] }, 0)).toBe('Eintrag 1 entfernen');
    });
  });
});

@Component({
  imports: [ReactiveFormsModule, FormlyForm],
  template: `<form [formGroup]="form"><formly-form [form]="form" [fields]="fields" [model]="model"></formly-form></form>`,
})
class RepeatHostComponent {
  form = new FormGroup({});
  model = { specimens: [{ name: 'a' }, { name: 'b' }] };
  fields: FormlyFieldConfig[] = [
    {
      key: 'specimens',
      type: 'repeat',
      props: { addText: 'Weitere Probe hinzufügen', itemLabel: 'Probe' },
      fieldArray: { fieldGroup: [{ key: 'name', type: 'input', id: 'name' }] },
    },
  ];
}

describe('RepeatComponent focus management', () => {
  let fixture: ComponentFixture<RepeatHostComponent>;
  let liveAnnouncer: LiveAnnouncer;

  const inputs = () => Array.from(fixture.nativeElement.querySelectorAll('input')) as HTMLInputElement[];
  const click = async (selector: string, index = 0) => {
    (fixture.nativeElement.querySelectorAll(selector)[index] as HTMLElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RepeatHostComponent],
      providers: [
        provideFormlyCore({
          types: [
            { name: 'repeat', component: RepeatComponent },
            { name: 'input', component: TestInputTypeComponent },
          ],
        }),
      ],
    }).compileComponents();
    liveAnnouncer = TestBed.inject(LiveAnnouncer);
    vi.spyOn(liveAnnouncer, 'announce').mockResolvedValue();
    fixture = TestBed.createComponent(RepeatHostComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  it('focuses the newly added item', async () => {
    await click('.repeat-add-button');
    expect(inputs()).toHaveLength(3);
    expect(document.activeElement).toBe(inputs()[2]);
  });

  it('focuses the following item and announces the removal', async () => {
    await click('#repeat-remove button', 0);
    expect(inputs()).toHaveLength(1);
    expect(document.activeElement).toBe(inputs()[0]);
    expect(liveAnnouncer.announce).toHaveBeenCalledWith('Probe 1 entfernt.', 'polite');
  });

  it('focuses the add button when the last item was removed', async () => {
    await click('#repeat-remove button', 1);
    await click('#repeat-remove button', 0);
    expect(inputs()).toHaveLength(0);
    expect(document.activeElement).toBe(fixture.nativeElement.querySelector('.repeat-add-button'));
  });
});

@Component({
  imports: [ReactiveFormsModule, FormlyAttributes],
  template: `<input [formControl]="formControl" [formlyAttributes]="field" />`,
})
class TestInputTypeComponent extends FieldType<FieldTypeConfig> {}
