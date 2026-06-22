'use client';

import { MapPin } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { isValidHyderabadPincode } from '@/lib/validators';

interface PincodeInputProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function PincodeInput({ value, onChange, className }: PincodeInputProps) {
  const isValid = value.length === 0 || isValidHyderabadPincode(value);
  const showError = value.length > 0 && !isValid;

  return (
    <div className={cn('space-y-2', className)}>
      <Label htmlFor="pincode" className="flex items-center gap-2">
        <MapPin className="h-4 w-4 text-primary" />
        Deliver to Pincode
      </Label>
      <Input
        id="pincode"
        inputMode="numeric"
        maxLength={6}
        placeholder="500081"
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, ''))}
        aria-invalid={showError}
        aria-describedby={showError ? 'pincode-error' : 'pincode-hint'}
        className={cn(showError && 'border-destructive focus-visible:ring-destructive')}
      />
      {showError ? (
        <p id="pincode-error" className="text-sm text-destructive">
          Enter a valid Hyderabad pincode (500001–500099).
        </p>
      ) : (
        <p id="pincode-hint" className="text-sm text-muted-foreground">
          {value && isValid ? `${value} (Hyderabad)` : 'Hyderabad only for MVP'}
        </p>
      )}
    </div>
  );
}
