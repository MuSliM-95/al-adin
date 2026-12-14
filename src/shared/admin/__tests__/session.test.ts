import type { AdminApi } from '../client';
import { confirmAdminSession } from '../sessionLogic';
import { AdminApiError, type AdminSession } from '../types';

function fakeApi(session: () => Promise<AdminSession | null>): AdminApi {
  return {
    login: jest.fn(),
    logout: jest.fn(),
    getSession: jest.fn(session),
    getCategories: jest.fn(),
    createCategory: jest.fn(),
    updateCategory: jest.fn(),
    deleteCategory: jest.fn(),
    getChapters: jest.fn(),
    createChapter: jest.fn(),
    updateChapter: jest.fn(),
    deleteChapter: jest.fn(),
  };
}

describe('confirmAdminSession', () => {
  it('открывает панель только по подтверждённому /auth/me с ролью ADMIN', async () => {
    const session = { id: '1', login: 'admin', role: 'ADMIN' };
    const decision = await confirmAdminSession(fakeApi(async () => session));
    expect(decision).toEqual({ state: 'admin', session });
  });

  it('не открывает панель, если /auth/me вернул null после успешного login', async () => {
    // Сценарий: login прошёл, но cookie не принята — /auth/me ответил 401.
    const decision = await confirmAdminSession(fakeApi(async () => null));
    expect(decision).toEqual({ state: 'anonymous' });
  });

  it('не открывает панель при ошибке /auth/me', async () => {
    const decision = await confirmAdminSession(
      fakeApi(async () => {
        throw new AdminApiError('Request failed', 500);
      })
    );
    expect(decision).toEqual({ state: 'anonymous' });
  });

  it('отказывает и закрывает сессию для роли не ADMIN', async () => {
    const decision = await confirmAdminSession(
      fakeApi(async () => ({ id: '2', login: 'user', role: 'USER' }))
    );
    expect(decision).toEqual({ state: 'denied' });
  });
});
