'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IconLogout } from '@tabler/icons-react';
import { Button, NavLink, Popover, Stack, Tooltip } from '@mantine/core';
import { logout } from '../../app/actions/auth';
import { primaryNavItems, secondaryNavItems, type NavItem } from './data';
import classes from './DashboardSidebar.module.css';

function getNavLinkProps(item: NavItem, collapsed: boolean) {
  return {
    label: collapsed ? undefined : item.label,
    'aria-label': collapsed ? item.label : undefined,
    leftSection: <item.icon size={18} stroke={1.8} />,
    className: collapsed ? `${classes.navLink} ${classes.navLinkCompact}` : classes.navLink,
    classNames: collapsed
      ? { body: classes.compactBody, section: classes.compactSection }
      : undefined,
  };
}

export function DashboardSidebar({ collapsed = false }: { collapsed?: boolean }) {
  const pathname = usePathname();

  return (
    <Stack h="100%" justify="space-between" py="md" px="xs">
      <div>
        <Stack gap={2}>
          {primaryNavItems.map((item) => {
            const props = {
              ...getNavLinkProps(item, collapsed),
              active: item.href === pathname,
              variant: 'filled' as const,
            };

            return (
              <Tooltip
                key={item.label}
                label={item.label}
                position="right"
                withArrow
                disabled={!collapsed}
              >
                {item.href ? (
                  <NavLink {...props} component={Link} href={item.href} />
                ) : (
                  <NavLink {...props} />
                )}
              </Tooltip>
            );
          })}
        </Stack>
      </div>
      <Stack gap={2}>
        {secondaryNavItems.map((item) => (
          <Tooltip
            key={item.label}
            label={item.label}
            position="right"
            withArrow
            disabled={!collapsed}
          >
            <div>
              <Popover position={collapsed ? 'right-end' : 'top'} withArrow shadow="md">
                <Popover.Target>
                  <NavLink {...getNavLinkProps(item, collapsed)} />
                </Popover.Target>
                <Popover.Dropdown>
                  <form action={logout}>
                    <Button type="submit" color="red" leftSection={<IconLogout size={16} />}>
                      Log out
                    </Button>
                  </form>
                </Popover.Dropdown>
              </Popover>
            </div>
          </Tooltip>
        ))}
      </Stack>
    </Stack>
  );
}
