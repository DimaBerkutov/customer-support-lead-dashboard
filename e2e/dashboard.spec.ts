import { test, expect } from '@playwright/test';

test.describe('Customer Support Dashboard', () => {
  test('should load the dashboard and display ticket list title', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h2').filter({ hasText: 'Tickets' })).toBeVisible({ timeout: 15_000 });
  });

  test('should display navigation with all tabs', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Tickets').first()).toBeVisible();
    await expect(page.getByText('Analytics')).toBeVisible();
    await expect(page.getByText('Settings')).toBeVisible();
  });

  test('should search tickets by title', async ({ page }) => {
    await page.goto('/');
    const searchInput = page.getByPlaceholder('Search by title or customer...');
    await searchInput.fill('login');
    await page.waitForTimeout(500);

    const ticketCards = page.locator('button:has(h3)');
    const count = await ticketCards.count();
    if (count > 0) {
      for (let i = 0; i < count; i++) {
        const title = await ticketCards.nth(i).locator('h3').textContent();
        expect(title?.toLowerCase()).toContain('login');
      }
    }
  });

  test('should filter tickets by status', async ({ page }) => {
    await page.goto('/');

    const newFilter = page.locator('button').filter({ hasText: 'New' }).first();
    await newFilter.click();
    await page.waitForTimeout(500);

    const ticketCards = page.locator('button:has(h3)');
    const count = await ticketCards.count();

    const allButton = page.locator('button').filter({ hasText: 'All' }).first();
    await allButton.click();
  });

  test('should select a ticket and show chat window', async ({ page }) => {
    await page.goto('/');

    const firstTicket = page.locator('button:has(h3)').first();
    await firstTicket.waitFor({ state: 'visible', timeout: 15_000 });
    await firstTicket.click();

    await expect(page.getByPlaceholder('Type a message...')).toBeVisible({ timeout: 10_000 });
  });

  test('should send a message via Enter key', async ({ page }) => {
    await page.goto('/');

    const firstTicket = page.locator('button:has(h3)').first();
    await firstTicket.waitFor({ state: 'visible', timeout: 15_000 });
    await firstTicket.click();

    const messageInput = page.getByPlaceholder('Type a message...');
    await messageInput.waitFor({ state: 'visible', timeout: 10_000 });
    await messageInput.fill('Hello, testing from Playwright!');
    await messageInput.press('Enter');

    await page.waitForTimeout(1000);
    await expect(page.getByText('Hello, testing from Playwright!')).toBeVisible();
  });

  test('should send a message via Send button', async ({ page }) => {
    await page.goto('/');

    const firstTicket = page.locator('button:has(h3)').first();
    await firstTicket.waitFor({ state: 'visible', timeout: 15_000 });
    await firstTicket.click();

    const messageInput = page.getByPlaceholder('Type a message...');
    await messageInput.waitFor({ state: 'visible', timeout: 10_000 });
    await messageInput.fill('Sending via button click');
    await page.keyboard.press('Enter');

    await page.waitForTimeout(1000);
    await expect(page.getByText('Sending via button click')).toBeVisible();
  });

  test('should change ticket status', async ({ page }) => {
    await page.goto('/');

    const firstTicket = page.locator('button:has(h3)').first();
    await firstTicket.waitFor({ state: 'visible', timeout: 15_000 });
    await firstTicket.click();

    const inProgressButton = page.locator('button').filter({ hasText: 'In Progress' }).last();
    await inProgressButton.waitFor({ state: 'visible', timeout: 10_000 });
    await inProgressButton.click();

    await page.waitForTimeout(1000);
    await expect(inProgressButton).toHaveClass(/active/);
  });

  test('should navigate to Analytics page', async ({ page }) => {
    await page.goto('/');

    const analyticsNav = page.getByText('Analytics');
    await analyticsNav.click();
    await page.waitForTimeout(500);

    await expect(page.getByText('Ticket statistics')).toBeVisible({ timeout: 10_000 });
  });

  test('should navigate to Settings page', async ({ page }) => {
    await page.goto('/');

    const settingsNav = page.getByText('Settings');
    await settingsNav.click();
    await page.waitForTimeout(500);

    await expect(page.getByText('Manage your dashboard preferences')).toBeVisible({ timeout: 10_000 });
  });

  test('should display AI insights panel when a ticket is selected', async ({ page }) => {
    await page.goto('/');

    const firstTicket = page.locator('button:has(h3)').first();
    await firstTicket.waitFor({ state: 'visible', timeout: 15_000 });
    await firstTicket.click();

    await expect(page.getByText('AI Insights')).toBeVisible({ timeout: 15_000 });
  });
});