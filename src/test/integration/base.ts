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

import { getFhirPathogenNotificationService, getRouter, overrides, setSelectedPathogenCodeDisplay } from '../shared/test-setup-utils';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { MockBuilder, MockedComponentFixture, MockProvider, MockRender } from 'ng-mocks';
import { FhirPathogenNotificationService } from '../../app/pathogen-notification/services/fhir-pathogen-notification.service';
import { PathogenNotificationStorageService } from '../../app/pathogen-notification/services/pathogen-notification-storage.service';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ClipboardDataService } from '../../app/pathogen-notification/services/clipboard-data.service';
import { environment } from '../../environments/environment';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { ChangeDetectorRef, Component, enableProdMode } from '@angular/core';
import { NGXLogger } from 'ngx-logger';
import { ReactiveFormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormlyModule } from '@ngx-formly/core';
import { FormlyMaterialModule } from '@ngx-formly/material';
import { MatStepperModule } from '@angular/material/stepper';
import {
  DeepMergeService,
  FollowUpMixedCodesService,
  FollowUpNotificationIdService,
  LOGGER_CONFIG_FOR_DEV,
  MaxHeightContentContainerComponent,
  MessageDialogService,
  PasteBoxComponent,
  SideNavigationComponent,
  StepNavigation,
} from '@gematik/demis-portal-core-library';
import { allowedRoutes, NotificationType } from '../../app/pathogen-notification/common/routing-helper';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MATERIAL_ANIMATIONS, MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTabsModule } from '@angular/material/tabs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { FormlyMatDatepickerModule } from '@ngx-formly/material/datepicker';
import { FavoritesAddComponent } from '../../app/pathogen-notification/components/favorites-add/favorites-add.component';
import { FavoritesListComponent } from '../../app/pathogen-notification/components/favorites-list/favorites-list.component';
import { HexhexbuttonComponent } from '../../app/pathogen-notification/legacy/components/hexhexbutton/hexhexbutton.component';
import { AutocompleteTypeComponent } from '../../app/pathogen-notification/legacy/formly/types/autocomplete/autocomplete-type.component';
import { RepeatComponent } from '../../app/pathogen-notification/legacy/formly/types/repeat/repeat.component';
import { ExpansionPanelWrapperComponent } from '../../app/pathogen-notification/legacy/formly/wrappers/expansion-panel-wrapper/expansion-panel.wrapper';
import { ValidationWrapperComponent } from '../../app/pathogen-notification/legacy/formly/wrappers/validation-wrapper/validation-wrapper.component';
import { PathogenFormlyConfig } from '../../app/pathogen-notification/formly/configs/formly-app-config';
import { NotificationFormValidationConfig } from '../../app/pathogen-notification/legacy/notification-form-validation-module';
import { PathogenFormValidationConfig } from '../../app/pathogen-notification/common/pathogen-formly-validation-module';
import { ErrorDialogService } from '../../app/pathogen-notification/services/error-dialog.service';
import { PathogenNotificationComponent } from '../../app/pathogen-notification/pathogen-notification.component';
import { PathogenNotificationService } from '../../app/pathogen-notification/pathogen-notification.service';
import { PathogenNotificationPrefillService } from '../../app/pathogen-notification/pathogen-notification-prefill.service';
import { FormStepComponent } from '../../app/pathogen-notification/form-step/form-step.component';
import { NotificationCategoryComponent } from '../../app/pathogen-notification/notification-category/notification-category.component';
import { NotificationStepFormComponent } from '../../app/pathogen-notification/notification-step-form/notification-step-form.component';
import { TEST_DATA } from '../shared/test-data';
import { AddressType, ContactPointInfo, PractitionerInfo } from '../../api/notification';
import { NotifierFacilityFormModel } from '../../app/pathogen-notification/legacy/models/pathogen-form-model';
import { By } from '@angular/platform-browser';
import { clickBackButton, clickNextButton, waitForStability } from '../shared/test-utils';
import { getStepper } from '../shared/material-harness-utils';
import { afterEach, beforeEach, expect, vi } from 'vitest';

// TODO remove once the core stepper's NG0100 errors are fixed.
// Register after fixture setup: ng-mocks requires configurable JIT metadata in dev mode.
export function useTemporaryProductionMode() {
  let devMode: unknown;
  beforeEach(() => {
    devMode = Reflect.get(globalThis, 'ngDevMode');
    enableProdMode();
  });
  afterEach(() => {
    Reflect.set(globalThis, 'ngDevMode', devMode);
  });
}

export const mainConfig: typeof environment.pathogenConfig = {
  featureFlags: {
    FEATURE_FLAG_NON_NOMINAL_NOTIFICATION: true,
    FEATURE_FLAG_ANONYMOUS_NOTIFICATION: true,
    FEATURE_FLAG_FOLLOW_UP_7_3: true,
  },
  gatewayPaths: {
    pathogen: '/notification/pathogen',
    pathogen_7_1: '/notification/pathogen/7.1',
    pathogen_7_3_non_nominal: '/notification/pathogen/7.3/non_nominal',
    pathogen_7_3_anonymous: '/notification/pathogen/7.3/anonymous',
  },
  pathToGateway: '../gateway/pathogen',
  pathToFuts: '/translation/ui-data-model/v6/fhir',
  futsPaths: {},
  ngxLoggerConfig: LOGGER_CONFIG_FOR_DEV,
  pathToDestinationLookup: '/destination-lookup/v1',
  production: false,
};

// Host as mock target: the real component is kept explicitly, so its own providers (provideStepNavigation()) are not mocked
@Component({ selector: 'app-integration-test-host', imports: [PathogenNotificationComponent], template: '<app-pathogen-notification />' })
class IntegrationTestHostComponent {}

export function buildMock(activatedRoute = false, notificationType: NotificationType = NotificationType.NominalNotification7_1) {
  const needsNoFederalStates = notificationType !== NotificationType.NominalNotification7_1;
  const builder = MockBuilder(IntegrationTestHostComponent)
    .keep(PathogenNotificationComponent)
    .keep(
      RouterModule.forRoot([
        {
          path: '**',
          component: PathogenNotificationComponent,
        },
      ])
    )
    .keep(FormlyMatDatepickerModule)
    .keep(MatAutocompleteModule)
    .keep(MatButtonModule)
    .keep(MatDialogModule)
    .keep(MatExpansionModule)
    .keep(MatFormFieldModule)
    .keep(MatIconModule)
    .keep(MatInputModule)
    .keep(MatOptionModule)
    .keep(MatSidenavModule)
    .keep(MatTabsModule)
    .keep(MatToolbarModule)
    .keep(RepeatComponent)
    .keep(AutocompleteTypeComponent)
    .keep(ExpansionPanelWrapperComponent)
    .keep(ValidationWrapperComponent)
    .keep(HexhexbuttonComponent)
    .keep(FavoritesListComponent)
    .keep(FavoritesAddComponent)
    .keep(PasteBoxComponent)
    .provide({ provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } })
    .provide({ provide: LiveAnnouncer, useValue: { announce: vi.fn().mockResolvedValue(undefined) } })
    .keep(MatIconTestingModule)
    .mock(NGXLogger)
    .keep(ReactiveFormsModule)
    .keep(MatStepperModule)
    .keep(MatProgressSpinnerModule)
    .keep(
      FormlyModule.forRoot({
        types: [...(PathogenFormlyConfig.types ?? [])],
        wrappers: [...(PathogenFormlyConfig.wrappers ?? [])],
        extensions: [...(PathogenFormlyConfig.extensions ?? [])],
        validators: [...(NotificationFormValidationConfig.validators ?? []), ...(PathogenFormValidationConfig.validators ?? [])],
        validationMessages: [...(NotificationFormValidationConfig.validationMessages ?? []), ...(PathogenFormlyConfig.validationMessages ?? [])],
        extras: NotificationFormValidationConfig.extras,
      })
    )
    .keep(MaxHeightContentContainerComponent)
    .keep(MessageDialogService)
    .keep(ErrorDialogService)
    .keep(FollowUpNotificationIdService)
    .keep(FollowUpMixedCodesService)
    .keep(FormlyMaterialModule)
    .provide(MockProvider(ChangeDetectorRef))
    .provide(MockProvider(FhirPathogenNotificationService, getFhirPathogenNotificationService(needsNoFederalStates)))
    .provide(provideHttpClient(withInterceptorsFromDi()))
    .provide(ClipboardDataService);

  builder
    .keep(SideNavigationComponent)
    .keep(FormStepComponent)
    .keep(NotificationCategoryComponent)
    .keep(NotificationStepFormComponent)
    .keep(PathogenNotificationService)
    .keep(PathogenNotificationPrefillService)
    .keep(DeepMergeService)
    .provide(
      MockProvider(PathogenNotificationStorageService, {
        ...overrides.pathogenNotificationStorageService,
        getNotifierFacilityModel: (): NotifierFacilityFormModel => {
          const notifier = structuredClone(TEST_DATA.notifierFacility);
          return {
            ...notifier,
            address: { ...notifier.address, addressType: AddressType.Current },
            contact: { ...notifier.contact, salutation: PractitionerInfo.SalutationEnum.Mr },
            contacts: {
              phoneNumbers: notifier.contacts.phoneNumbers.map(contact => ({ ...contact, contactType: ContactPointInfo.ContactTypeEnum.Phone })),
              emailAddresses: notifier.contacts.emailAddresses.map(contact => ({ ...contact, contactType: ContactPointInfo.ContactTypeEnum.Email })),
            },
          };
        },
        getFavorites: () => [],
        setSelectedPathogenCodeDisplay,
        removeSelectedPathogenCodeDisplay: () => setSelectedPathogenCodeDisplay(undefined),
      })
    );

  if (notificationType === NotificationType.FollowUpNotification7_1) {
    builder.provide(MockProvider(Router, getRouter(allowedRoutes.followUp)));
  } else if (notificationType === NotificationType.AnonymousNotification7_3) {
    builder.provide(MockProvider(Router, getRouter(allowedRoutes.anonymous)));
  } else if (notificationType === NotificationType.NonNominalNotification7_3) {
    builder.provide(MockProvider(Router, getRouter(allowedRoutes.nonNominal)));
  } else if (notificationType === NotificationType.FollowUpNotification7_3) {
    builder.provide(MockProvider(Router, getRouter(allowedRoutes.followUpNonNominal)));
  }

  if (activatedRoute) {
    builder.provide(MockProvider(ActivatedRoute, overrides.activatedRoute));
  }

  return builder;
}

export function setupIntegrationTests(customPathogenConfig?: any) {
  environment.pathogenConfig = customPathogenConfig ?? mainConfig;
  const fixture = MockRender(IntegrationTestHostComponent) as unknown as MockedComponentFixture<PathogenNotificationComponent>;
  const component = fixture.debugElement.query(By.directive(PathogenNotificationComponent)).componentInstance as PathogenNotificationComponent;
  const loader = TestbedHarnessEnvironment.loader(fixture);
  fixture.detectChanges();
  return { fixture, component, loader };
}

export type IntegrationFixture = MockedComponentFixture<PathogenNotificationComponent>;

export async function switchToIntegrationPage(pageNumber: number, fixture: IntegrationFixture) {
  const coreComponent = fixture.debugElement.query(By.directive(PathogenNotificationComponent));
  if (coreComponent) {
    const navigation = coreComponent.injector.get(StepNavigation);
    navigation.goToStep(pageNumber - 1);
    await waitForStability(fixture);
    expect(navigation.currentStepIndex()).toBe(pageNumber - 1);
  } else {
    const steps = await (await getStepper(TestbedHarnessEnvironment.loader(fixture))).getSteps();
    const selected = await Promise.all(steps.map(step => step.isSelected()));
    const currentPage = selected.indexOf(true) + 1;
    for (let page = currentPage; page < pageNumber; page++) await clickNextButton(fixture);
    for (let page = currentPage; page > pageNumber; page--) await clickBackButton(fixture);
  }
}
