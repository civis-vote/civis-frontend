import { BehaviorSubject, of, throwError } from 'rxjs';

import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let apollo: { query: jasmine.Spy };
  let toastService: { displayToast: jasmine.Spy };
  let tokenService: { hasToken$: BehaviorSubject<any>; token: string; clearToken: jasmine.Spy };

  const unauthorizedError = {
    message: 'GraphQL error: Unauthorized',
    graphQLErrors: [{ message: 'Unauthorized' }],
    networkError: null
  };

  function createService(hasToken: boolean, queryResult?: any) {
    apollo = { query: jasmine.createSpy('query').and.returnValue(queryResult) };
    toastService = { displayToast: jasmine.createSpy('displayToast') };
    tokenService = {
      hasToken$: new BehaviorSubject<any>(hasToken),
      token: 'stale-token',
      clearToken: jasmine.createSpy('clearToken')
    };
    service = new UserService(apollo as any, tokenService as any, toastService as any);
  }

  it('does not query the current user when there is no token', () => {
    createService(false);

    expect(apollo.query).not.toHaveBeenCalled();
    expect(service.userLoaded$.value).toBe(false);
  });

  it('stores the user and marks them loaded when the query succeeds', () => {
    const user = { id: '1', city: { id: '2' } };
    createService(true, of({ data: { userCurrent: user } }));

    expect(service.currentUser).toEqual(user);
    expect(service.userLoaded$.value).toBe(true);
  });

  it('emits logged out without displaying a toast when the token is rejected as unauthorized', () => {
    createService(true, throwError(unauthorizedError));

    expect(service.userLoaded$.value).toBe(false);
    expect(toastService.displayToast).not.toHaveBeenCalled();
  });

  it('clears the stale token when the query fails with an auth error', () => {
    createService(true, throwError(unauthorizedError));

    expect(tokenService.clearToken).toHaveBeenCalled();
  });

  it('does not display a toast when the query fails with a 401 network error', () => {
    createService(true, throwError({ message: 'Network error', networkError: { status: 401 } }));

    expect(toastService.displayToast).not.toHaveBeenCalled();
  });

  it('displays a toast when the query fails with a non-auth error', () => {
    const serverError = {
      message: 'GraphQL error: Something went wrong',
      graphQLErrors: [{ message: 'Something went wrong' }]
    };
    createService(true, throwError(serverError));

    expect(service.userLoaded$.value).toBe(false);
    expect(toastService.displayToast).toHaveBeenCalledWith('error', serverError);
  });
});
