<img align="right" width="250" height="47" src="./media/Gematik_Logo_Flag.png"/> <br/>      

# Release portal-pathogen

## Release 1.9.11
- Improved screenreader support
- Updated minor/patch versions of dependencies
- Fixed Clipboard data errors for filterable select fields and radio buttons 
- Removed FEATURE_FLAG_CORE_SIDENAV and legacy code
- Prevented empty diagnostic subheadings
- Disabled critical CSS inlining in production builds

## Release 1.9.10
- Updated minor/patch versions of dependencies
- Added description texts for specific fields
- Improved tab sequence for form fields and buttons
- Updated @gematik/demis-portal-core-library to 4.5.2
- Improved accessibility for repeater component

## Release 1.9.9
- Updated minor/patch versions of dependencies
- Finalized new side navigation from portal-core incl. clipboard data handling and accessibility improvements (FEATURE_FLAG_CORE_SIDENAV)
- Added required fields hint
- Replaced all autocomplete fields with filterable-select (FEATURE_FLAG_FILTERABLE_PATHOGEN)
- Removed deprecated angular packages

## Release 1.9.8
- Migrated from Karma/Jasmine to Vitest/Playwright for testing
- Removed FEATURE_FLAG_FOOTER_LINKS_CORRECTION
- Updated @gematik/demis-portal-core-library to 4.4.8
- Adapted renovate.json
- Added min-release-age to .npmrc
- Added FEATURE_FLAG_CORE_SIDENAV incl. new side navigation component from portal-core
- Updated minor/patch versions of dependencies
- Removed FEATURE_FLAG_FILTERABLE_SELECT_SUBPATHOGEN 
- Improved accessibility attributes

## Release 1.9.7
- Removed FEATURE_FLAG_PLACEHOLDER_REMOVAL
- Updated @gematik/demis-portal-core-library to 4.4.6 incl. a11y improvements for pastebox, repeater and dialogs
- Removed FEATURE_FLAG_REFERENCE_FIELD
- Removed FEATURE_FLAG_UUID_VALIDATION

## Release 1.9.6
- Allowed resistance-status radio button labels to wrap on narrower screens
- Added filterable select for subpathogen selection (FEATURE_FLAG_FILTERABLE_SELECT_SUBPATHOGEN)
- Updated @gematik/demis-portal-core-library to 4.3.1
- Updated form layout classes

## Release 1.9.5
- Removed FEATURE_FLAG_REMOVABLE_ANALYT
- Removed FEATURE_FLAG_PORTAL_HEADER_FOOTER: forms footer is now always rendered
- Updated notificationIdReference handling to reset value when set to NoReference
- Removed placeholder texts from non-select input fields

## Release 1.9.4
- Fixed third party license collection
- Removed FEATURE_FLAG_PORTAL_ACCESSIBILITY
- Added UUID validation for initialNotificationId field (FEATURE_FLAG_UUID_VALIDATION)
- Changed notificationIdReference labels
- Changed disclaimer text for non-nominal notified person
- Updated NGINX-Base-Image to 1.31.2

## Release 1.9.3
- Added generic filter select from portal-core for analyt (FEATURE_FLAG_REMOVABLE_ANALYT)
- Removed NgModule configuration
- Fixed styling errors for different spacings and diversity problems
- Updated @gematik/demis-portal-core-library to 4.2.5
- Added new clipboard key for reference field (FEATURE_FLAG_REFERENCE_FIELD)

## Release 1.9.1
- Removed FEATURE_FLAG_WITHOUT_CONTACT_POINT_USE
- Removed FEATURE_FLAG_MIXED_FOLLOW_UP
- Removed FEATURE_FLAG_PORTAL_ERROR_DIALOG_FILTERING
- Updated @gematik/demis-portal-core-library to 4.2.2
- Added correctly configurable logging
- Updated NGINX-Base-Image to 1.31.0
- Removed FEATURE_FLAG_PORTAL_PAGE_STRUCTURE
- Added reference field and logic (FEATURE_FLAG_REFERENCE_FIELD)

## Release 1.9.0
- Updated NGINX-Base-Image to 1.29.8
- Removed FEATURE_FLAG_FOLLOW_UP_NOTIFICATION_PORTAL_PATHOGEN
- Updated @gematik/demis-portal-core-library to 3.2.1
- Added filtering of validation errors in the dialog after submitting a notification (FEATURE_FLAG_PORTAL_ERROR_DIALOG_FILTERING)
- Used §7.1 paths for §7.1 notification instead of default paths
- Added §7.3 follow up notification handling (FEATURE_FLAG_FOLLOW_UP_7_3)
- Updated NGINX-Base-Image to 1.30.0
- Set Datepicker minDate to 1900

## Release 1.8.0
- Updated disclaimer texts
- Added anonymous notification §7.3
- Updated @gematik/demis-portal-core-library to 3.2.0

## Release 1.7.1
- Removed usage parameter from contact
- Updated Base Image to 1.29.5
- Used fixed version of formly-datepicker from portal-core 3.0.7 and removed obsolete code
- Updated @gematik/demis-portal-core-library to 3.0.9
- Updated Angular dependencies
- Added follow-up mixed dialog
- Fixed duplicate spinner dialog display

## Release 1.7.0
- Updated @gematik/demis-portal-core-library to 3.0.5
- Added accessibility statement footer link (FEATURE_FLAG_PORTAL_ACCESSIBILITY)
- Updated Angular to v21
- Added ids to SideStepper
- Removed CPU limit from helm chart
- Added handling of mixed follow-up notifications with both §6.1 and §7.1 codes (FEATURE_FLAG_FOLLOW_UP_MIXED_CODES)
- Removed istio helm chart
- Fixed change detection bug in spinner-dialog
- Changed imprint link and added ids in footer (FEATURE_FLAG_FOOTER_LINKS_CORRECTION)

## Release 1.6.5
- Removed data-cy attributes from elements
- Updated @gematik/demis-portal-core-library to 2.3.9
- Fixed vulnerabilities in dependencies
- Adapted gender enum according to openapi model, added gender other x
- Added eslint config and fixed linting issues
- Added possibility to pass staticSystemVersion to gateway
- Removed feature flag NEW_API_ENDPOINTS

## Release 1.6.4
- Updated @gematik/demis-portal-core-library to 2.3.8
- Changed info icon in formly templates
- Disabled Sandbox for ChromeHeadless browser to run karma tests in CI
- Updated Base Image to 1.29.4-alpine3.23-slim
- Removed FEATURE_FLAG_PORTAL_PASTEBOX
- Integrated form footer from core library
- Added routing and header for § 7.3 anonymous notification (FEATURE_FLAG_ANONYMOUS_NOTIFICATION)
- Fixed vulnerabilities in dependencies

## Release 1.6.3
- Removed FEATURE_FLAG_PORTAL_ERROR_DIALOG
- Updated @gematik/demis-portal-core-library to 2.3.6
- Updated Angular dependencies to version 19.2.17
- Improved clipboard logic for follow-up notification
- Refined follow-up pop-up dialog text

## Release 1.6.2
- Updated @gematik/demis-portal-core-library to 2.3.3
- Implemented notifiedPersonNotByName config from Portal-Core

## Release 1.6.1
- Removed FEATURE_FLAG_PORTAL_SUBMIT and FEATURE_FLAG_PORTAL_ERROR_DIALOG_ON_SUBMIT
- Implemented HeaderSection from Portal-Core (FEATURE_FLAG_PORTAL_PAGE_STRUCTURE)
- Implemented validation to ensure that the notificationCategory for follow-up notifications matches the selected notificationType
- Updated ngx-formly to 7.0.0
- Implemented notifiedPersonAnonymous config from Portal-Core
- Implemented FollowUpNotificationService from Portal-Core and remove existing one from project
- Updated @gematik/demis-portal-core-library to 2.3.2
- Removed FEATURE_FLAG_PATHOGEN_DATEPICKER
- Updated NGINX-Base-Image to 1.29.3

## Release 1.6.0
- Added GET call to fetch notificationCategory based on notificationId (follow-up)
- Improve UX of autocomplete fields
- Removed FEATURE_FLAG_PORTAL_REPEAT
- Improved enable/disable handling for pathogen and subpathogen selection
- add configmap checksum as annotation to force pod restart on configmap change
- Finalize follow up notification logic and design
- Fix change detection issue for 7.3 notification
- Update @gematik/demis-portal-core-library to 2.2.3
- Add new clipboard key for laboratoryOrderId

## Release 1.5.2
- Use submit- and spinner-dialog from Portal-Core (FEATURE_FLAG_PORTAL_SUBMIT)

## Release 1.5.1
- Fixed a bug, where validation errors where not shown
- Removed a date mapping function in favor of an updated version of the datepicker
- Improved notificationId info text
- Upgraded dependencies
- Added test:coverage npm script to run a single test run with coverage report
- fixed clipboard data bug which disables request for pathogen data based on notificationCategory changes

## Release 1.5.0
- Implementation of §7.1 follow-up notification (FEATURE_FLAG_FOLLOW_UP_NOTIFICATION_PORTAL_PATHOGEN)
- add new API endpoints activated by feature flag FEATURE_FLAG_NEW_API_ENDPOINTS
- add fhirProfile header for futs requests
- Switch to errorDialog from CoreLibrary for submit (FEATURE_FLAG_PORTAL_ERROR_DIALOG_ON_SUBMIT)
- Bugfix for submittingFacility contacts in case of copy checkbox usage

## Release 1.4.7
- Updated Angular version
- Updated Nginx version
- Updated Portal-Core Library version

## Release 1.4.6
- Updated data model

## Release 1.4.5
- Changed inputs to outline style
- Updated Readme license disclaimer
- implementation of §7.3 notification (non nominal)
- include new paste box from core lib
- include new repeat component from core lib

## Release 1.4.4
- Updated Portal-Core Library version

## Release 1.4.3
- Updated Portal-Core Library version
- Updated Nginx version
- New Color Scheme
- Bugfix for Checkbox
- Replaced hardcoded futs path with dynamic path

## Release 1.4.2
- Updated ospo-resources for adding additional notes and disclaimer

## Release 1.4.1
- Add new font and background color

## Release 1.4.0
- First official GitHub-Release
