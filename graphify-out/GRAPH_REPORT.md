# Graph Report - fr-ticket-admin  (2026-05-31)

## Corpus Check
- 116 files · ~44,802 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 796 nodes · 1506 edges · 52 communities (40 shown, 12 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ce27e263`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 46|Community 46]]
- [[_COMMUNITY_Community 48|Community 48]]
- [[_COMMUNITY_Community 49|Community 49]]
- [[_COMMUNITY_Community 51|Community 51]]

## God Nodes (most connected - your core abstractions)
1. `cn()` - 280 edges
2. `Button()` - 31 edges
3. `compilerOptions` - 17 edges
4. `What You Must Do When Invoked` - 16 edges
5. `/graphify` - 15 edges
6. `Editing this README` - 14 edges
7. `Separator()` - 13 edges
8. `Increment Spec: 001-api-error-response-alignment` - 12 edges
9. `Shared Context: api-error-response-alignment` - 11 edges
10. `Input()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `DataTableFilterDropdown()` --calls--> `cn()`  [EXTRACTED]
  src/components/refine-ui/data-table/data-table-filter.tsx → src/lib/utils.ts
- `DataTableFilterDropdownActions()` --calls--> `cn()`  [EXTRACTED]
  src/components/refine-ui/data-table/data-table-filter.tsx → src/lib/utils.ts
- `DataTableFilterDropdownDateSinglePicker()` --calls--> `cn()`  [EXTRACTED]
  src/components/refine-ui/data-table/data-table-filter.tsx → src/lib/utils.ts
- `DataTableFilterDropdownDateRangePicker()` --calls--> `cn()`  [EXTRACTED]
  src/components/refine-ui/data-table/data-table-filter.tsx → src/lib/utils.ts
- `DataTableFilterOperatorSelect()` --calls--> `cn()`  [EXTRACTED]
  src/components/refine-ui/data-table/data-table-filter.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (52 total, 12 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (65): dependencies, class-variance-authority, clsx, cmdk, date-fns, dayjs, embla-carousel-react, @hookform/resolvers (+57 more)

### Community 1 - "Community 1"
Cohesion: 0.06
Nodes (47): AVAILABLE_ROLES, DOCUMENT_TYPES, EventCreateFormValues, LocationFormValue, UserCreateFormValues, DataTablePaginationProps, EventEditFormValues, EventRecord (+39 more)

### Community 2 - "Community 2"
Cohesion: 0.06
Nodes (35): DeleteButton, DeleteButtonProps, CRUD_OPERATOR_LABELS, DataTableFilterComboboxProps, DataTableFilterDropdown(), DataTableFilterDropdownActions(), DataTableFilterDropdownActionsProps, DataTableFilterDropdownDateRangePicker() (+27 more)

### Community 3 - "Community 3"
Cohesion: 0.08
Nodes (37): useIsMobile(), cn(), Progress(), ScrollArea(), ScrollBar(), Sheet(), SheetContent(), SheetDescription() (+29 more)

### Community 4 - "Community 4"
Cohesion: 0.10
Nodes (27): SignInForm(), SignUpForm(), EventImage, EventStatus, Location, STATUS_LABEL, STATUS_VARIANT, LoadingOverlay (+19 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (35): For --cluster-only, For git commit hook, For /graphify add, For /graphify explain, For /graphify path, For /graphify query, For native CLAUDE.md integration, For --update (incremental re-extraction) (+27 more)

### Community 6 - "Community 6"
Cohesion: 0.06
Nodes (34): 10. Decisiones Tecnicas, 11. Open questions (resueltas), 1.1 Situacion Actual, 1.2 Problema, 1.3 Alcance, 1.4 Impacto en la Arquitectura, 1. Contexto y Razonamiento, 2.1 TypeScript Interfaces del Error Contract (+26 more)

### Community 7 - "Community 7"
Cohesion: 0.13
Nodes (19): authProviderClient, eventsDataProvider, extractImageFiles(), getAuthHeaderWithoutContentType(), handleResponse(), toFileArray(), uploadGalleryImages(), uploadMainImage() (+11 more)

### Community 8 - "Community 8"
Cohesion: 0.07
Nodes (26): devDependencies, cross-env, eslint, eslint-config-next, @netlify/plugin-nextjs, postcss, tailwindcss, @tailwindcss/postcss (+18 more)

### Community 9 - "Community 9"
Cohesion: 0.09
Nodes (21): compilerOptions, allowJs, esModuleInterop, forceConsistentCasingInFileNames, incremental, isolatedModules, jsx, lib (+13 more)

### Community 10 - "Community 10"
Cohesion: 0.13
Nodes (17): MobileHeader(), getDisplayName(), IconProps, ItemIcon(), MenuItemProps, SidebarButton(), SidebarButtonProps, SidebarHeader() (+9 more)

### Community 11 - "Community 11"
Cohesion: 0.13
Nodes (15): DesktopHeader(), UserDropdown(), ThemeOption, themeOptions, DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem() (+7 more)

### Community 12 - "Community 12"
Cohesion: 0.10
Nodes (20): Add your files, Authors and acknowledgment, Badges, Collaborate with your team, Contributing, Description, Editing this README, fr-ticket-admin (+12 more)

### Community 13 - "Community 13"
Cohesion: 0.16
Nodes (12): AVAILABLE_ROLES, Identity, AlertDialog(), AlertDialogAction(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader() (+4 more)

### Community 14 - "Community 14"
Cohesion: 0.12
Nodes (11): Menubar(), MenubarCheckboxItem(), MenubarContent(), MenubarItem(), MenubarLabel(), MenubarRadioItem(), MenubarSeparator(), MenubarShortcut() (+3 more)

### Community 15 - "Community 15"
Cohesion: 0.15
Nodes (12): CreateButton, CreateButtonProps, EditButton, EditButtonProps, Event, EventStatus, STATUS_LABEL, STATUS_VARIANT (+4 more)

### Community 16 - "Community 16"
Cohesion: 0.12
Nodes (16): Artifact evidence, Auth Provider Client - login, Canonical artifacts, Current status, Data Provider Events - handleResponse, Data Provider Users - handleResponse, Decisions locked, i18n ES (+8 more)

### Community 17 - "Community 17"
Cohesion: 0.12
Nodes (9): ContextMenuCheckboxItem(), ContextMenuContent(), ContextMenuItem(), ContextMenuLabel(), ContextMenuRadioItem(), ContextMenuSeparator(), ContextMenuShortcut(), ContextMenuSubContent() (+1 more)

### Community 18 - "Community 18"
Cohesion: 0.17
Nodes (11): Toaster(), initialState, Theme, ThemeProviderContext, ThemeProviderProps, ThemeProviderState, useTheme(), ThemeSelect() (+3 more)

### Community 19 - "Community 19"
Cohesion: 0.19
Nodes (12): DataTable(), DataTableNoData(), DataTableProps, DataTablePagination(), Table(), TableBody(), TableCaption(), TableCell() (+4 more)

### Community 20 - "Community 20"
Cohesion: 0.19
Nodes (10): CloneButton, CloneButtonProps, ListButton, ListButtonProps, DataTableSorter(), DataTableSorterProps, AlertDialogCancel(), Button() (+2 more)

### Community 21 - "Community 21"
Cohesion: 0.19
Nodes (13): Carousel(), CarouselApi, CarouselContent(), CarouselContext, CarouselContextProps, CarouselItem(), CarouselNext(), CarouselOptions (+5 more)

### Community 22 - "Community 22"
Cohesion: 0.26
Nodes (9): getInitials(), User, UserAvatar(), User, UserInfo(), Avatar(), AvatarFallback(), AvatarImage() (+1 more)

### Community 23 - "Community 23"
Cohesion: 0.21
Nodes (7): metadata, RefineContext(), RefineContextProps, es, UndoableNotification(), UndoableNotificationProps, useNotificationProvider()

### Community 24 - "Community 24"
Cohesion: 0.15
Nodes (12): Dependency Graph, Execution Order, T-01: Crear interfaces TypeScript de ApiErrorResponse, T-02: Crear funcion parseApiError, T-03: Crear funcion resolveErrorMessage, T-04: Integrar parseApiError en data provider de events, T-05: Integrar parseApiError en data provider de users, T-06: Integrar parseApiError en auth provider login (+4 more)

### Community 25 - "Community 25"
Cohesion: 0.18
Nodes (6): DrawerContent(), DrawerDescription(), DrawerFooter(), DrawerHeader(), DrawerOverlay(), DrawerTitle()

### Community 26 - "Community 26"
Cohesion: 0.22
Nodes (8): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), THEMES, useChart()

### Community 27 - "Community 27"
Cohesion: 0.22
Nodes (9): NavigationMenu(), NavigationMenuContent(), NavigationMenuIndicator(), NavigationMenuItem(), NavigationMenuLink(), NavigationMenuList(), NavigationMenuTrigger(), navigationMenuTriggerStyle (+1 more)

### Community 28 - "Community 28"
Cohesion: 0.36
Nodes (5): ErrorComponent(), Tooltip(), TooltipContent(), TooltipProvider(), TooltipTrigger()

### Community 29 - "Community 29"
Cohesion: 0.22
Nodes (7): Pagination(), PaginationContent(), PaginationEllipsis(), PaginationLink(), PaginationLinkProps, PaginationNext(), PaginationPrevious()

### Community 30 - "Community 30"
Cohesion: 0.29
Nodes (6): RefreshButton, RefreshButtonProps, EditView(), EditViewHeader(), EditViewHeaderProps, EditViewProps

### Community 31 - "Community 31"
Cohesion: 0.43
Nodes (5): ToggleGroup(), ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

### Community 32 - "Community 32"
Cohesion: 0.40
Nodes (3): InputOTP(), InputOTPGroup(), InputOTPSlot()

### Community 33 - "Community 33"
Cohesion: 0.40
Nodes (4): Tabs(), TabsContent(), TabsList(), TabsTrigger()

### Community 34 - "Community 34"
Cohesion: 0.40
Nodes (3): AccordionContent(), AccordionItem(), AccordionTrigger()

### Community 35 - "Community 35"
Cohesion: 0.50
Nodes (4): Alert(), AlertDescription(), AlertTitle(), alertVariants

### Community 36 - "Community 36"
Cohesion: 0.40
Nodes (4): Header(), Layout(), Sidebar(), ThemeProvider()

## Knowledge Gaps
- **308 isolated node(s):** `nextConfig`, `name`, `version`, `private`, `node` (+303 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `Community 3` to `Community 1`, `Community 2`, `Community 4`, `Community 10`, `Community 11`, `Community 13`, `Community 14`, `Community 15`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 40`, `Community 43`?**
  _High betweenness centrality (0.296) - this node is a cross-community bridge._
- **Why does `Button()` connect `Community 20` to `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 42`, `Community 10`, `Community 11`, `Community 13`, `Community 15`, `Community 18`, `Community 21`, `Community 23`, `Community 28`, `Community 29`, `Community 30`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Why does `dependencies` connect `Community 0` to `Community 8`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **What connects `nextConfig`, `name`, `version` to the rest of the system?**
  _308 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.03076923076923077 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.05734767025089606 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.05585106382978723 - nodes in this community are weakly interconnected._