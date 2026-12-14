import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Pipe, PipeTransform, NO_ERRORS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ModalModule } from 'ngx-bootstrap';
import { BehaviorSubject } from 'rxjs';

import { ProfileComponent } from './profile.component';
import { UserService } from 'src/app/shared/services/user.service';
import { ErrorService } from 'src/app/shared/components/error-modal/error.service';
import { Apollo } from 'apollo-angular';

@Pipe({ name: 'translate' })
class MockTranslatePipe implements PipeTransform {
  transform(value: string): string {
    return value;
  }
}

describe('ProfileComponent', () => {
  let component: ProfileComponent;
  let fixture: ComponentFixture<ProfileComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule, ModalModule.forRoot()],
      declarations: [ProfileComponent, MockTranslatePipe],
      providers: [
        { provide: UserService, useValue: { userLoaded$: new BehaviorSubject(null), getCurrentUser: () => {} } },
        { provide: Apollo, useValue: {} },
        { provide: ErrorService, useValue: {} },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('opens the update modal for email when "Change email" is clicked', () => {
    const button = fixture.debugElement.query(By.css('.login-change-cta button'));

    button.triggerEventHandler('click', null);

    expect(component.updateField).toBe('email');
    expect(component.showModal).toBe(true);
  });

  it('shows only the email field when updating email', () => {
    component.updateField = 'email';
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('#password'))).toBeNull();
    expect(fixture.debugElement.query(By.css('.info-tips'))).toBeNull();
    expect(fixture.debugElement.query(By.css('#email'))).not.toBeNull();
  });

  it('does not show a "Reset password" CTA since v1 auth is OTP-based', () => {
    expect(fixture.debugElement.query(By.css('.reset-cta'))).toBeNull();
  });
});
