"use client";

import { useState } from "react";
import { ChevronsUpDown } from "lucide-react";
import { sellerTypes } from "@/components/org_partners/seller-labels";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { SellerOption } from "@/services/org_sales/sales.service";

/** Buscador de vendedores por nombre o correo. */
export function SellerPicker({
  id,
  sellers,
  value,
  none,
  notFound,
  onChange,
  disabled,
  className,
}: {
  id?: string;
  sellers: SellerOption[];
  value: number | null;
  /** Texto de la opción sin vendedor. */
  none: string;
  notFound: string;
  onChange: (id: number | null) => void;
  disabled?: boolean;
  className?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const selected = sellers.find((seller) => seller.id === value);

  const select = (next: number | null) => {
    onChange(next);
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          aria-label={id ? undefined : "Vendedor"}
          disabled={disabled}
          className={cn("justify-between bg-white font-normal", className)}
        >
          <span className="truncate">{selected?.name ?? none}</span>
          <ChevronsUpDown className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0" align="start">
        <Command>
          <CommandInput placeholder="Buscar vendedor" />
          <CommandList>
            <CommandEmpty className="px-4 py-6 text-center text-sm text-muted-foreground">
              {notFound}
            </CommandEmpty>
            <CommandGroup>
              <CommandItem value={none} onSelect={() => select(null)}>
                {none}
              </CommandItem>
              {sellers.map((seller) => (
                <CommandItem
                  key={seller.id}
                  value={`${seller.name} ${seller.email}`}
                  onSelect={() => select(seller.id)}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{seller.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {seller.email}
                    </span>
                  </span>
                  {seller.type && (
                    <span className="text-xs text-muted-foreground">
                      {sellerTypes[seller.type].label}
                    </span>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
