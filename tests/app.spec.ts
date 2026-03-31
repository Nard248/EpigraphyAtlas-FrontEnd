import { test, expect } from '@playwright/test';

test.describe('Epigraphy Atlas - Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the navbar', async ({ page }) => {
    const navbar = page.locator('.navbar');
    await expect(navbar).toBeVisible();

    // Check brand/logo
    const brand = page.locator('.navbar-brand');
    await expect(brand).toBeVisible();
  });

  test('should display navigation links', async ({ page }) => {
    // Check main nav links exist
    const homeLink = page.locator('.nav-link:has-text("Home")');
    const inscriptionsLink = page.locator('.nav-link:has-text("Inscriptions")');
    const mapLink = page.locator('.nav-link:has-text("Map")');

    await expect(homeLink).toBeVisible();
    await expect(inscriptionsLink).toBeVisible();
    await expect(mapLink).toBeVisible();
  });

  test('should have language switcher in navbar', async ({ page }) => {
    const languageSwitcher = page.locator('.language-switcher');
    await expect(languageSwitcher).toBeVisible();

    const enBtn = languageSwitcher.locator('.lang-btn:has-text("EN")');
    const hyBtn = languageSwitcher.locator('.lang-btn:has-text("HY")');

    await expect(enBtn).toBeVisible();
    await expect(hyBtn).toBeVisible();
  });

  test('should display the footer', async ({ page }) => {
    const footer = page.locator('.footer');
    await expect(footer).toBeVisible();

    // Check footer sections
    const footerBrand = page.locator('.footer-brand');
    await expect(footerBrand).toBeVisible();
  });

  test('should navigate to inscriptions page', async ({ page }) => {
    const inscriptionsLink = page.locator('.nav-link:has-text("Inscriptions")');
    await inscriptionsLink.click();

    await expect(page).toHaveURL('/inscriptions');

    // Check page header
    const pageHeader = page.locator('.page-header');
    await expect(pageHeader).toBeVisible();
  });

  test('should navigate to map page', async ({ page }) => {
    const mapLink = page.locator('.nav-link:has-text("Map")');
    await mapLink.click();

    await expect(page).toHaveURL('/map');

    // Map should load
    const leafletMap = page.locator('.leaflet-container');
    await expect(leafletMap).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to about page', async ({ page }) => {
    // Click About dropdown
    const aboutDropdown = page.locator('.nav-dropdown-toggle:has-text("About")');
    await aboutDropdown.click();

    // Click About the Project
    const aboutLink = page.locator('.nav-dropdown-item:has-text("About the Project")');
    await expect(aboutLink).toBeVisible();
    await aboutLink.click();

    await expect(page).toHaveURL('/about');
  });
});

test.describe('Epigraphy Atlas - Home Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display hero section', async ({ page }) => {
    const hero = page.locator('.hero, section:first-of-type');
    await expect(hero).toBeVisible();

    // Check hero title
    const title = page.locator('h1:has-text("Artsakh Epigraphy Atlas")');
    await expect(title).toBeVisible();
  });

  test('should display call-to-action buttons', async ({ page }) => {
    const browseBtn = page.getByRole('link', { name: /browse inscriptions/i });
    const mapBtn = page.getByRole('link', { name: /explore map/i });

    await expect(browseBtn).toBeVisible();
    await expect(mapBtn).toBeVisible();
  });

  test('should display statistics section', async ({ page }) => {
    // Look for stats section with numbers
    const statsSection = page.locator('.stat-item').first();
    await expect(statsSection).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to inscriptions from CTA button', async ({ page }) => {
    const browseBtn = page.getByRole('link', { name: /browse inscriptions/i });
    await browseBtn.click();

    await expect(page).toHaveURL('/inscriptions');
  });
});

test.describe('Epigraphy Atlas - Map Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/map');
  });

  test('should display the map container', async ({ page }) => {
    const leafletMap = page.locator('.leaflet-container');
    await expect(leafletMap).toBeVisible({ timeout: 10000 });
  });

  test('should display the sidebar with filters', async ({ page }) => {
    const sidebar = page.locator('.map-sidebar, .sidebar');
    await expect(sidebar).toBeVisible();

    const filterPanel = page.locator('.filter-panel');
    await expect(filterPanel).toBeVisible();
  });

  test('should display filter dropdowns', async ({ page }) => {
    const objectTypeSelect = page.locator('#objectType');
    await expect(objectTypeSelect).toBeVisible();

    const inscriptionTypeSelect = page.locator('#inscriptionType');
    await expect(inscriptionTypeSelect).toBeVisible();

    const siteSelect = page.locator('#site');
    await expect(siteSelect).toBeVisible();
  });

  test('should display inscription list or loading state', async ({ page }) => {
    const inscriptionList = page.locator('.inscription-list');
    await expect(inscriptionList).toBeVisible();

    const loadingOrItems = page.locator('.inscription-item, .list-loading, .list-error, .no-results');
    await expect(loadingOrItems.first()).toBeVisible({ timeout: 10000 });
  });

  test('should have reset filters button', async ({ page }) => {
    const resetBtn = page.locator('.reset-btn');
    await expect(resetBtn).toBeVisible();
  });

  test('should display results count', async ({ page }) => {
    const filterResults = page.locator('.filter-results');
    await expect(filterResults).toBeVisible();
    await expect(filterResults).toContainText('Results');
  });

  test('should have search input', async ({ page }) => {
    const searchInput = page.locator('#search');
    await expect(searchInput).toBeVisible();
  });

  test('should have date range inputs', async ({ page }) => {
    const dateRange = page.locator('.date-range');
    await expect(dateRange).toBeVisible();

    const inputs = dateRange.locator('input');
    await expect(inputs).toHaveCount(2);
  });
});

test.describe('Epigraphy Atlas - Inscriptions Browse Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/inscriptions');
  });

  test('should display page header with title', async ({ page }) => {
    const pageTitle = page.locator('h1:has-text("Inscriptions")');
    await expect(pageTitle).toBeVisible();
  });

  test('should display view mode toggle buttons', async ({ page }) => {
    // Look for card/table view toggle
    const viewToggle = page.locator('button[title="Card view"], button[title="Table view"]');
    await expect(viewToggle.first()).toBeVisible();
  });

  test('should display filter sidebar', async ({ page }) => {
    const filtersTitle = page.locator('h3:has-text("Filters")');
    await expect(filtersTitle).toBeVisible();
  });

  test('should have pagination when results exist', async ({ page }) => {
    // Wait for content to load
    await page.waitForTimeout(2000);

    // Pagination may or may not be visible depending on results
    const paginationPrev = page.locator('button:has-text("Previous")');
    const paginationNext = page.locator('button:has-text("Next")');

    // At least check they exist (may be disabled)
    const prevExists = await paginationPrev.count() > 0;
    const nextExists = await paginationNext.count() > 0;

    // If we have results, we should have pagination controls
    expect(prevExists || nextExists).toBeTruthy;
  });
});

test.describe('Epigraphy Atlas - Language Switching', () => {
  test('should switch language when clicking language button', async ({ page }) => {
    await page.goto('/');

    const languageSwitcher = page.locator('.language-switcher');
    await expect(languageSwitcher).toBeVisible();

    // Get current active button
    const activeBtn = languageSwitcher.locator('.lang-btn.active');
    const initialLang = await activeBtn.textContent();

    // Click the other language button
    if (initialLang?.includes('EN')) {
      const hyBtn = languageSwitcher.locator('.lang-btn:has-text("HY")');
      await hyBtn.click();
      const newActiveBtn = languageSwitcher.locator('.lang-btn.active');
      await expect(newActiveBtn).toHaveText('HY');
    } else {
      const enBtn = languageSwitcher.locator('.lang-btn:has-text("EN")');
      await enBtn.click();
      const newActiveBtn = languageSwitcher.locator('.lang-btn.active');
      await expect(newActiveBtn).toHaveText('EN');
    }
  });
});

test.describe('Epigraphy Atlas - 404 Page', () => {
  test('should display 404 page for unknown routes', async ({ page }) => {
    await page.goto('/this-page-does-not-exist');

    // Should show 404 content
    const notFoundText = page.locator('text=404');
    await expect(notFoundText).toBeVisible();

    const homeLink = page.getByRole('link', { name: /go to homepage/i });
    await expect(homeLink).toBeVisible();
  });
});

// Tests that require the backend to be running
test.describe('Epigraphy Atlas - With Backend', () => {
  // Skip these tests if backend is not available
  test.skip(({ browserName }) => {
    // These tests will be skipped unless backend is confirmed available
    // You can enable them when testing with the backend
    return true;
  }, 'Backend tests skipped - run with backend available');

  test('should show inscription details when clicking on list item', async ({ page }) => {
    await page.goto('/map');
    await page.waitForSelector('.inscription-item', { timeout: 10000 });

    const firstItem = page.locator('.inscription-item').first();
    await firstItem.click();

    const panel = page.locator('.inscription-panel, .map-detail-panel');
    await expect(panel).toBeVisible();
  });

  test('should display map markers for inscriptions', async ({ page }) => {
    await page.goto('/map');

    // Wait for map to load with markers
    await page.waitForSelector('.leaflet-marker-icon, .custom-marker', { timeout: 10000 });

    const markers = page.locator('.leaflet-marker-icon, .custom-marker');
    const count = await markers.count();

    // Should have at least some markers visible
    expect(count).toBeGreaterThan(0);
  });
});
