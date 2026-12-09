'use client';

import type { ReactNode } from 'react';
import { IconLayoutSidebarLeftCollapse, IconLayoutSidebarLeftExpand } from '@tabler/icons-react';
import {
  ActionIcon,
  AppShell,
  AppShellHeader,
  AppShellMain,
  AppShellNavbar,
  Burger,
} from '@mantine/core';
import { useDisclosure, useLocalStorage, useMediaQuery } from '@mantine/hooks';
import { DashboardHeader } from './DashboardHeader';
import { DashboardSidebar } from './DashboardSidebar';
import classes from './DashboardShell.module.css';

export function DashboardShell({ children }: { children: ReactNode }) {
  const [opened, { toggle }] = useDisclosure();
  const [collapsed, setCollapsed] = useLocalStorage({
    key: 'fixitcrm-sidebar-collapsed',
    defaultValue: false,
  });
  const isDesktop = useMediaQuery('(min-width: 48em)');
  const compact = collapsed && Boolean(isDesktop);

  return (
    <AppShell
      header={{ height: 70 }}
      navbar={{
        width: { base: 260, sm: collapsed ? 72 : 260 },
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      padding="md"
    >
      <AppShellHeader>
        <DashboardHeader
          burger={
            <>
              <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
              <ActionIcon
                variant="default"
                size="lg"
                visibleFrom="sm"
                onClick={() => setCollapsed((current) => !current)}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {collapsed ? (
                  <IconLayoutSidebarLeftExpand size={20} stroke={1.6} />
                ) : (
                  <IconLayoutSidebarLeftCollapse size={20} stroke={1.6} />
                )}
              </ActionIcon>
            </>
          }
        />
      </AppShellHeader>
      <AppShellNavbar className={classes.navbar}>
        <DashboardSidebar collapsed={compact} />
      </AppShellNavbar>
      <AppShellMain className={classes.main}>{children}</AppShellMain>
    </AppShell>
  );
}
