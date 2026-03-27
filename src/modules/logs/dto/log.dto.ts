import {
  IsString,
  IsNotEmpty,
  IsEnum,
  ValidateIf,
  IsMongoId,
  IsOptional,
  IsObject,
  IsInt,
} from 'class-validator';


export enum ModuleTransactionEnum {
  IMPORT = 'import',
  EXPORT = 'export',
  DELETE = 'delete',
  UPDATE = 'update',
  UPDATE_MANY = 'updateMany',
  ADD = 'add',
  ASSIGN = 'assign',
}

export enum ModuleTypeEnum {
  PARENT = 'parent',
  CHILD = 'child',
}

export class ModuleTransactionLogDto {

  @IsInt()
  @IsNotEmpty()
  module_id: number;

  @IsString()
  @IsNotEmpty()
  module_name: string;

  @IsEnum(ModuleTransactionEnum)
  @IsNotEmpty()
  action: ModuleTransactionEnum;

  @IsString()
  @IsOptional()
  message: string;

  @ValidateIf(
    (o) =>
      o.action ===
      (ModuleTransactionEnum.UPDATE || ModuleTransactionEnum.UPDATE_MANY),
  )
  @IsObject()
  @IsOptional()
  changes?: string;

  @ValidateIf((o) => o.action === ModuleTransactionEnum.UPDATE)
  @IsNotEmpty()
  @IsMongoId({ each: true })
  row_id?: string | string[];
}

export class RealLogDto {
  @IsInt()
  @IsNotEmpty()
  module_id: number;

  @IsString()
  @IsOptional()
  row_id: string;

  @IsEnum(ModuleTypeEnum)
  @IsOptional()
  module_type: ModuleTypeEnum;
}


