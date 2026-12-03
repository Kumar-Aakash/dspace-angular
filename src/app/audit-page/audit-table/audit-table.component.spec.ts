import { NO_ERRORS_SCHEMA } from '@angular/core';
import {
  ComponentFixture,
  TestBed,
  waitForAsync,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { Audit } from '@dspace/core/audit/model/audit.model';
import { DSONameService } from '@dspace/core/breadcrumbs/dso-name.service';
import { DSpaceObjectDataService } from '@dspace/core/data/dspace-object-data.service';
import { PaginatedList } from '@dspace/core/data/paginated-list.model';
import { DSpaceObject } from '@dspace/core/shared/dspace-object.model';
import { AuditMock } from '@dspace/core/testing/audit.mock';
import { DSONameServiceMock } from '@dspace/core/testing/dso-name.service.mock';
import { createSuccessfulRemoteDataObject$ } from '@dspace/core/utilities/remote-data.utils';
import { TranslateModule } from '@ngx-translate/core';
import { of } from 'rxjs';
import { PaginationComponent } from 'src/app/shared/pagination/pagination.component';

import { AuditTableComponent } from './audit-table.component';

describe('AuditTableComponent', () => {
  let component: AuditTableComponent;
  let fixture: ComponentFixture<AuditTableComponent>;

  let audits = new PaginatedList() as PaginatedList<Audit>;
  const dSpaceObjectDataService = jasmine.createSpyObj('DSpaceObjectDataService', { findById: createSuccessfulRemoteDataObject$(new DSpaceObject()) });


  beforeEach(waitForAsync(() => {
    audits.page = [ AuditMock ];
    TestBed.configureTestingModule({
      imports: [
        TranslateModule.forRoot(),
        RouterTestingModule.withRoutes([]),
        AuditTableComponent,
        PaginationComponent,
      ],
      providers: [
        { provide: DSONameService, useValue: new DSONameServiceMock() },
        { provide: DSpaceObjectDataService, useValue: dSpaceObjectDataService },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .overrideComponent(AuditTableComponent, {
        remove: { imports: [PaginationComponent] },
      })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AuditTableComponent);
    component = fixture.componentInstance;
    component.audits = audits;
    component.isOverviewPage = true;
    fixture.detectChanges();
  });

  describe('table structure', () => {

    it('should display the entityType in the first column', () => {
      const rowElements = fixture.debugElement.queryAll(By.css('tbody tr'));
      const el = rowElements[0].query(By.css('td:nth-child(1)')).nativeElement;
      expect(el.textContent).toContain(audits.page[0].eventType);
    });

    it('should display the eperson in the second column', () => {
      const rowElements = fixture.debugElement.queryAll(By.css('tbody tr'));
      const el = rowElements[0].query(By.css('td:nth-child(2)')).nativeElement;
      expect(el.textContent).toContain(audits.page[0].epersonName);
    });

    it('should display the timestamp in the third column', () => {
      const rowElements = fixture.debugElement.queryAll(By.css('tbody tr'));
      const el = rowElements[0].query(By.css('td:nth-child(3)')).nativeElement;
      expect(el.textContent).toContain('2020-11-13 10:41:06');
    });

    it('should display the objectUUID in the fourth column', () => {
      const rowElements = fixture.debugElement.queryAll(By.css('tbody tr'));
      const el = rowElements[0].query(By.css('td:nth-child(4)')).nativeElement;
      expect(el.textContent).toContain(audits.page[0].objectUUID);
    });

    it('should display the objectType in the fifth column', () => {
      const rowElements = fixture.debugElement.queryAll(By.css('tbody tr'));
      const el = rowElements[0].query(By.css('td:nth-child(5)')).nativeElement;
      expect(el.textContent).toContain(audits.page[0].objectType);
    });

    it('should display the subjectUUID in the sixth column', () => {
      const rowElements = fixture.debugElement.queryAll(By.css('tbody tr'));
      const el = rowElements[0].query(By.css('td:nth-child(6)')).nativeElement;
      expect(el.textContent).toContain(audits.page[0].subjectUUID);
    });

    it('should display the subjectType in the seventh column', () => {
      const rowElements = fixture.debugElement.queryAll(By.css('tbody tr'));
      const el = rowElements[0].query(By.css('td:nth-child(7)')).nativeElement;
      expect(el.textContent).toContain(audits.page[0].subjectType);
    });

    it('should not render a disclosure button when the audit has no details', () => {
      expect(fixture.debugElement.query(By.css('button.audit-row-toggle'))).toBeNull();
    });
  });

  describe('when the audit has details', () => {
    const detailedAudit = Object.assign(new Audit(), AuditMock, {
      hasDetails: true,
      isCollapsed: true,
    });

    beforeEach(() => {
      detailedAudit.hasDetails = true;
      detailedAudit.isCollapsed = true;
      spyOn(component, 'getObjectRoute$').and.returnValue(of('/items/object-uuid'));
      component.audits = Object.assign(new PaginatedList<Audit>(), {
        page: [detailedAudit],
      });
      fixture.detectChanges();
    });

    it('should render the disclosure as a button that keyboard users can operate', () => {
      const toggle = fixture.debugElement.query(By.css('button.audit-row-toggle'));

      expect(toggle).toBeTruthy();
      expect(toggle.nativeElement.tagName).toBe('BUTTON');
      expect(toggle.nativeElement.getAttribute('type')).toBe('button');
      expect(toggle.nativeElement.tabIndex).toBe(0);
      expect(toggle.nativeElement.getAttribute('aria-expanded')).toBe('false');
      expect(toggle.nativeElement.getAttribute('aria-controls')).toBe(detailedAudit.id);
      expect(toggle.nativeElement.textContent).toContain(detailedAudit.eventType);
      expect(toggle.query(By.css('a'))).toBeNull();

      toggle.nativeElement.click();
      fixture.detectChanges();

      expect(detailedAudit.isCollapsed).toBeFalse();
      expect(toggle.nativeElement.getAttribute('aria-expanded')).toBe('true');
      expect(fixture.debugElement.query(By.css(`tr[id="${detailedAudit.id}"]`))).toBeTruthy();
    });

    it('should leave identifier links outside the disclosure button', () => {
      const toggle = fixture.debugElement.query(By.css('button.audit-row-toggle'));
      const links = fixture.debugElement.queryAll(By.css('tbody a'));

      expect(links.length).toBeGreaterThan(0);
      links.forEach((link) => {
        expect(toggle.nativeElement.contains(link.nativeElement)).toBeFalse();
      });
    });
  });
});
