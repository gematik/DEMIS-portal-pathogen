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

import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { StepNavigation } from '@gematik/demis-portal-core-library';
import { FieldType, FormlyFieldConfig, FormlyForm, FormlyModule } from '@ngx-formly/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationStepFormComponent } from '../notification-step-form/notification-step-form.component';
import { PathogenNotificationService } from '../pathogen-notification.service';
import { FormStepComponent, FormStepConfig } from './form-step.component';

@Component({
  imports: [ReactiveFormsModule],
  template: '<input [formControl]="formControl" />',
})
class InputTestComponent extends FieldType {}

describe('FormStepComponent', () => {
  let fixture: ComponentFixture<FormStepComponent>;
  let group: FormGroup;
  let model: ReturnType<typeof signal<{ institutionName: string }>>;
  let fields: ReturnType<typeof signal<FormlyFieldConfig[]>>;
  const service = { sendData: vi.fn(), isFormValid: vi.fn() };
  const onModelChange = vi.fn();

  function createStep(config: Partial<FormStepConfig> = {}): void {
    fixture = TestBed.createComponent(FormStepComponent);
    fixture.componentRef.setInput('inputData', {
      title: 'Test title',
      group,
      model,
      fields,
      onModelChange,
      showBack: true,
      showNext: true,
      ...config,
    } satisfies FormStepConfig);
    fixture.detectChanges();
  }

  function renderActions(template: ReturnType<FormStepComponent['actionsLeft']>): HTMLElement {
    const view = template.createEmbeddedView({});
    view.detectChanges();
    const container = document.createElement('div');
    view.rootNodes.forEach(node => container.appendChild(node));
    return container;
  }

  beforeEach(async () => {
    vi.clearAllMocks();
    service.isFormValid.mockReturnValue(true);
    group = new FormGroup({});
    model = signal({ institutionName: 'Initial facility' });
    fields = signal<FormlyFieldConfig[]>([{ key: 'institutionName', type: 'input-test' }]);
    await TestBed.configureTestingModule({
      imports: [FormStepComponent, FormlyModule.forRoot({ types: [{ name: 'input-test', component: InputTestComponent }] })],
      providers: [
        { provide: PathogenNotificationService, useValue: service },
        { provide: StepNavigation, useValue: { previous: vi.fn(), next: vi.fn(), canGoToPrevious: () => true, canGoToNext: () => true } },
      ],
    }).compileComponents();
  });

  it('renders the configured title with the default header IDs', () => {
    createStep();
    const stepForm = fixture.debugElement.query(By.directive(NotificationStepFormComponent)).componentInstance as NotificationStepFormComponent;
    expect(stepForm.title()).toBe('Test title');
    expect(fixture.nativeElement.querySelector('#notifier-facility-headline').textContent).toContain('Test title');
  });

  it('uses configured header IDs', () => {
    createStep({ sectionId: 'custom-section-header', headlineId: 'custom-headline' });
    expect(fixture.nativeElement.querySelector('#custom-section-header')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('#custom-headline')).not.toBeNull();
  });

  it('passes the configured group, model and fields to Formly', () => {
    createStep();
    const formly = fixture.debugElement.query(By.directive(FormlyForm)).componentInstance as FormlyForm;
    expect(formly.form).toBe(group);
    expect(formly.model).toBe(model());
    expect(formly.fields).toBe(fields());
    expect(fixture.nativeElement.querySelector('input').value).toBe('Initial facility');
  });

  it('writes user input to the group and model and notifies the configured handler', () => {
    createStep();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = 'Updated facility';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    expect(group.get('institutionName').value).toBe('Updated facility');
    expect(model().institutionName).toBe('Updated facility');
    expect(onModelChange).toHaveBeenCalled();
  });

  it('does not fail without a model change handler', () => {
    createStep({ onModelChange: undefined });
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = 'Updated facility';

    expect(() => input.dispatchEvent(new Event('input', { bubbles: true }))).not.toThrow();
  });

  it('renders updated field and model signals', async () => {
    createStep();
    model.set({ institutionName: 'Replacement facility' });
    fields.set([
      { key: 'institutionName', type: 'input-test' },
      { key: 'departmentName', type: 'input-test' },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelectorAll('input')).toHaveLength(2);
    expect(group.get('institutionName').value).toBe('Replacement facility');
  });

  it('provides back, next and submit actions by default', () => {
    createStep();
    const left = renderActions(fixture.componentInstance.actionsLeft());
    const right = renderActions(fixture.componentInstance.actionsRight());

    expect(left.querySelector('#btn-nav-action-back')).not.toBeNull();
    expect(right.querySelector('#btn-nav-action-next')).not.toBeNull();
    right.querySelector<HTMLButtonElement>('#btn-send-notification').click();
    expect(service.sendData).toHaveBeenCalledOnce();
  });

  it('omits the left actions when showBack is false', () => {
    createStep({ showBack: false });
    expect(fixture.componentInstance.actionsLeft()).toBeUndefined();
    expect(fixture.componentInstance.actionsRight()).toBeDefined();
  });

  it('omits the next button when showNext is false', () => {
    createStep({ showNext: false });
    const right = renderActions(fixture.componentInstance.actionsRight());

    expect(right.querySelector('#btn-nav-action-next')).toBeNull();
    expect(right.querySelector('#btn-send-notification')).not.toBeNull();
  });
});
