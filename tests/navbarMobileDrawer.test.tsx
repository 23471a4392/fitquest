import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Navbar } from '../src/components/Navbar';

describe('Navbar Mobile Responsive Drawer', () => {
  it('toggles accessible mobile drawer and closes it after navigation', () => {
    const onNavigate = vi.fn();

    render(
      <Navbar
        player={null}
        activeScreen="welcome"
        soundEnabled={true}
        musicEnabled={false}
        onNavigate={onNavigate}
        onToggleSound={vi.fn()}
        onToggleMusic={vi.fn()}
      />
    );

    const toggleBtn = screen.getByRole('button', { name: /Open navigation menu/i });
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('region', { name: /Mobile Navigation Menu/i })).toBeNull();

    fireEvent.click(toggleBtn);
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('true');
    const drawer = screen.getByRole('region', { name: /Mobile Navigation Menu/i });
    expect(drawer).toBeTruthy();

    // Click an item inside the mobile drawer
    const drawerButtons = drawer.querySelectorAll('button');
    expect(drawerButtons.length).toBeGreaterThanOrEqual(10);
    fireEvent.click(drawerButtons[2]);

    expect(onNavigate).toHaveBeenCalledWith('metabolic_lab');
    expect(screen.queryByRole('region', { name: /Mobile Navigation Menu/i })).toBeNull();
  });
});
