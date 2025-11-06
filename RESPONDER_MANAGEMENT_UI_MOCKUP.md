# Responder Management UI Mockup

## Main View - Responders Table

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ 👥 Responder Management                              [+ Add New Responder]       │
│ Create, view, update, and manage responders                                      │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│ [🔍 Search by name, role, department...]  [All Roles ▼]  [All Departments ▼]   │
│ [All Status ▼]  [Sort by: Name ▼]  [↑]              Clear all filters           │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│                    Responders List (5 of 5)                                      │
├────┬────────────┬──────────┬──────────────┬────────────┬─────────┬──────────────┤
│ ID │ Name       │ Role     │ Contact Info │ Department │ Status  │ Created      │
├────┼────────────┼──────────┼──────────────┼────────────┼─────────┼──────────────┤
│ #1 │ John Doe   │ Officer  │ john@ex.com  │ Fire Dept  │[✓]Avail │ 2024-11-01   │
│    │            │          │              │            │         │ [Edit][Del]  │
├────┼────────────┼──────────┼──────────────┼────────────┼─────────┼──────────────┤
│ #2 │ Jane Smith │ Manager  │ jane@ex.com  │ Safety     │[○]Unav  │ 2024-11-02   │
│    │            │          │              │            │         │ [Edit][Del]  │
└────┴────────────┴──────────┴──────────────┴────────────┴─────────┴──────────────┘
```

## Create Responder Modal

```
┌─────────────────────────────────────────────────────────────────────┐
│ Add New Responder                                              [✕]  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│ Name *                          Role *                              │
│ [___________________________]   [___________________________]       │
│                                                                     │
│ Contact Info                    Department                          │
│ [___________________________]   [___________________________]       │
│                                                                     │
│ ☑ Available                                                         │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                                       [Cancel] [✓ Create Responder] │
└─────────────────────────────────────────────────────────────────────┘
```

## Edit Responder Modal

```
┌─────────────────────────────────────────────────────────────────────┐
│ Edit Responder                                                 [✕]  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│ Name *                          Role *                              │
│ [John Doe________________]      [Fire Safety Officer________]      │
│                                                                     │
│ Contact Info                    Department                          │
│ [john@example.com________]      [Fire Department____________]      │
│                                                                     │
│ ☑ Available                                                         │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                                       [Cancel] [✓ Save Changes]     │
└─────────────────────────────────────────────────────────────────────┘
```

## Delete Confirmation Modal

```
┌─────────────────────────────────────────────────────────────────────┐
│ Confirm Deletion                                               [✕]  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│ Are you sure you want to delete responder John Doe                 │
│ (Fire Safety Officer)? This action cannot be undone.               │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                                       [Cancel] [🗑️ Delete Responder]│
└─────────────────────────────────────────────────────────────────────┘
```

## States

### Loading State
```
┌─────────────────────────────────────────────────────────────────────┐
│                         🔄                                          │
│                    Loading responders...                            │
└─────────────────────────────────────────────────────────────────────┘
```

### Empty State
```
┌─────────────────────────────────────────────────────────────────────┐
│                         📋                                          │
│    No responders found. Click "Add New Responder" to create one.   │
└─────────────────────────────────────────────────────────────────────┘
```

### Error Alert
```
┌─────────────────────────────────────────────────────────────────────┐
│ ✕ Error: Failed to fetch responders. Please try again.        [✕]  │
└─────────────────────────────────────────────────────────────────────┘
```

### Success Alert
```
┌─────────────────────────────────────────────────────────────────────┐
│ ✓ Responder created successfully                               [✕]  │
└─────────────────────────────────────────────────────────────────────┘
```

## Form Validation Example

```
┌─────────────────────────────────────────────────────────────────────┐
│ Add New Responder                                              [✕]  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│ Name *                          Role *                              │
│ [___________________________]   [_____123456789012345678901234567]  │
│ ⚠ Name is required             ⚠ Role must be 100 chars or less    │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

## Filtered View Example

```
┌─────────────────────────────────────────────────────────────────────┐
│ [🔍 fire]  [Officer ▼]  [Fire Department ▼]  [Available ▼]  [Name▼]│
│                                                  Clear all filters   │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    Responders List (2 of 5)                         │
└─────────────────────────────────────────────────────────────────────┘
```

## Mobile View (Responsive)

```
┌──────────────────────────────┐
│ 👥 Responder Management      │
│ [+ Add New Responder]        │
└──────────────────────────────┘

┌──────────────────────────────┐
│ [🔍 Search...          ]     │
│ [All Roles ▼]                │
│ [All Departments ▼]          │
│ [All Status ▼]               │
│ [Sort by: Name ▼] [↑]        │
└──────────────────────────────┘

┌──────────────────────────────┐
│ #1 John Doe                  │
│ Officer                      │
│ Fire Department              │
│ john@example.com             │
│ [✓] Available                │
│ Created: 2024-11-01          │
│ [Edit] [Delete]              │
├──────────────────────────────┤
│ #2 Jane Smith                │
│ Manager                      │
│ Safety Department            │
│ jane@example.com             │
│ [○] Unavailable              │
│ Created: 2024-11-02          │
│ [Edit] [Delete]              │
└──────────────────────────────┘
```

## Features Visualization

### Sortable Columns
- Click column header to sort
- Click again to reverse order
- Shows ↑ or ↓ indicator

### Availability Toggle
```
Available:   [✓ Available]    (Green button)
Unavailable: [○ Unavailable]  (Gray button)
```

### Action Buttons
```
[✏️ Edit]   - Opens edit modal
[🗑️ Delete] - Opens confirmation modal
```

### Search Highlighting (Future Enhancement)
```
Search: "john"
Results: John Doe (john@example.com)
         ^^^^         ^^^^
```

## Color Scheme

- Primary Actions: Blue (#007bff)
- Success: Green (#28a745)
- Danger/Delete: Red (#dc3545)
- Secondary: Gray (#6c757d)
- Available Badge: Green background
- Unavailable Badge: Gray background
- Role Badge: Secondary color

## Icons Used (React Icons)

- FaPlus: Add button
- FaEdit: Edit button
- FaTrash: Delete button
- FaSearch: Search input
- FaCheck: Save/Confirm actions
- FaToggleOn: Available status
- FaToggleOff: Unavailable status

## Interactions

1. **Table Row Hover**: Slight background color change
2. **Button Hover**: Slight scale/color change
3. **Disabled State**: Grayed out with cursor: not-allowed
4. **Loading State**: Spinner animation
5. **Alert Auto-dismiss**: Fades out after 3 seconds
6. **Modal Backdrop**: Semi-transparent dark overlay
7. **Form Focus**: Blue border on active input
