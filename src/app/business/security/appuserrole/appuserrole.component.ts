import { DOCUMENT } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  OnInit,
  Renderer2,
  ViewChild,
  inject,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import {
  AppUserRoleResponse,
  CustomValidators,
  DataResponse,
  RoleSaveUpdateRequest,
  User,
} from '@app/core/class';
import { MessageConstants } from '@app/core/constants';
import {
  CommonService,
  LoaderService,
  NotificationService,
  SecurityService,
} from '@app/core/services';
import { isCommonErrorShow } from '@environments/environment';
import { TranslocoService, arabicFieldValue } from '@app/core/i18n';
declare var $: any;
import { Subscription, take } from 'rxjs';
import { ConfirmDialogComponent } from '@app/shared/confirm-dialog/confirm-dialog.component';
@Component({
  selector: 'app-appuserrole',
  standalone: false,
  templateUrl: './appuserrole.component.html',
  styleUrls: ['./appuserrole.component.css'],
})
export class AppUserRoleComponent implements OnInit, AfterViewInit, OnDestroy {
  // Current User
  public appUserProfileId: string = '';

  // Permission
  public isView = false;
  public isCreate = false;
  public isUpdate = false;
  public isDelete = false;

  // Page display prevention Message
  public pageDisplayMessage = 'common.toast.pageNotAllowed';

  //Pagination
  public totalRows: number = 0;
  public currentPage: number = 1;
  public pageSize: number = 5;
  public pageCount: number = 0;
  public startPage: number = 1;
  public endPage: number = 5;
  public pageSizeList: number[] = this.commonService.pageSize();

  // Form Details
  public appUserRoleForm: FormGroup;
  public isEdit: boolean = false;

  // Response related
  public appUserRoleList: AppUserRoleResponse[] = [];
  public error_message: any;
  private subscription: Subscription = new Subscription();
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;
  private transloco = inject(TranslocoService);
  /** translation key, shown through the transloco pipe */
  deleteConfirmationMessage = 'security.role.deleteConfirm';
  private itemIdToDelete: string | null = null;
  constructor(
    @Inject(DOCUMENT) private document: Document,
    private elementRef: ElementRef,
    public router: Router,
    private renderer: Renderer2,
    private loadingService: LoaderService,
    private notifyService: NotificationService,
    private commonService: CommonService,
    private securityService: SecurityService,
    private formBuilder: FormBuilder,
    private titleService: Title
  ) {
    this.subscription = this.commonService
      .GetLoggedInUser()
      .subscribe((userInformation: User) => {
        this.appUserProfileId = userInformation.Id;
      });
    this.loadPermission(this.router.url);
  }

  ngOnInit(): void {
    this.transloco
      .load(`security/${this.transloco.getActiveLang()}`)
      .pipe(take(1))
      .subscribe(() => this.titleService.setTitle(this.transloco.translate('security.role.pageTitle')));
    this.createForm();
    this.getAllAppUserRolesPagination(this.currentPage, this.pageSize);
  }

  ngAfterViewInit() {
  }

  loadPermission(url: any): void {
    const permissionModel = this.commonService.getMenuPermission(url);
    this.isView = permissionModel.IsView;
    this.isCreate = permissionModel.IsCreate;
    this.isUpdate = permissionModel.IsUpdate;
    this.isDelete = permissionModel.IsDelete;
  }

  // ===============================================================================================================
  // FORM & DATA INITIALIZATION
  // ===============================================================================================================
  createForm() {
    this.appUserRoleForm = this.formBuilder.group({
      Id: [null],
      RoleName: [
        '',
        [Validators.required, CustomValidators.englishText(1, 50)],
      ], // English text validator
      RoleNameAr: ['', [Validators.maxLength(50)]], // optional Arabic name (D4)
      Description: [
        '',
        [Validators.required, CustomValidators.englishText(1, 100)],
      ], // English text validator
      CreateUpdateBy: this.appUserProfileId,
      IsActive: [true],
    });
  }

  getAllAppUserRolesPagination(pageNumber: number, pageSize: number) {
    this.loadingService.setLoading(true);
    this.securityService
      .getAllAppUserRolesPagination(pageNumber, pageSize)
      .subscribe({
        next: (response: DataResponse) => {
          this.loadingService.setLoading(false);
          if (response.ResponseCode === 200) {
            this.appUserRoleList = response.Result.Items;
            this.currentPage = response.Result.CurrentPage;
            this.pageCount = response.Result.PageCount;
            this.totalRows = response.Result.RowCount;
            this.updatePageIndices();
          } else {
            this.notifyService.showError(
              'security.role.notFound',
              MessageConstants.GENERAL_ERROR_TITLE
            );
            return;
          }
        },
        error: (error) => {
          this.loadingService.setLoading(false);
          this.error_message = error.error;
          this.notifyService.showError(
            isCommonErrorShow
              ? 'common.toast.internalError'
              : this.error_message,
            MessageConstants.GENERAL_ERROR_TITLE
          );
          return;
        },
      });
  }

  changePageSize(event: any): void {
    this.currentPage = 1; // Reset to first page whenever page size changes
    this.getAllAppUserRolesPagination(this.currentPage, this.pageSize);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.pageCount) {
      this.getAllAppUserRolesPagination(page, this.pageSize);
    }
  }

  updatePageIndices(): void {
    this.startPage = (this.currentPage - 1) * this.pageSize + 1;
    this.endPage = this.startPage - 1 + this.appUserRoleList.length;
  }

  loadScripts(urls: string[]) {
    for (const url of urls) {
      const script = this.renderer.createElement('script');
      script.src = url;
      script.type = 'text/javascript';
      this.renderer.appendChild(document.body, script);
    }
  }

  // ===============================================================================================================
  // CREATE UPDATE & DELETE
  // ===============================================================================================================
  createUpdateAppUserRole(appUserRole): void {
    let roleRequest: RoleSaveUpdateRequest & { RoleNameAr?: string | null } = new RoleSaveUpdateRequest();
    this.loadingService.setLoading(true);
    if (this.appUserRoleForm.invalid) {
      this.loadingService.setLoading(false);
      this.appUserRoleForm.markAllAsTouched();
      return;
    }
    if (!this.isEdit) {
      roleRequest.ActionName = 'Save';
      roleRequest.Id = null;
      roleRequest.RoleName = appUserRole['RoleName'];
      roleRequest.RoleNameAr = arabicFieldValue(appUserRole['RoleNameAr'], this.isEdit);
      roleRequest.Description = appUserRole['Description'];
      roleRequest.CreateUpdateBy = appUserRole['CreateUpdateBy'];
      roleRequest.IsActive = appUserRole['IsActive'];
    } else {
      roleRequest.ActionName = 'Update';
      roleRequest.Id = appUserRole['Id'];
      roleRequest.RoleName = appUserRole['RoleName'];
      roleRequest.RoleNameAr = arabicFieldValue(appUserRole['RoleNameAr'], this.isEdit);
      roleRequest.Description = appUserRole['Description'];
      roleRequest.CreateUpdateBy = appUserRole['CreateUpdateBy'];
      roleRequest.IsActive = appUserRole['IsActive'];
    }

    this.securityService.createUpdateAppUserRole(roleRequest).subscribe({
      next: (response: DataResponse) => {
        this.loadingService.setLoading(false);
        if (response.Success) {
          this.notifyService.showSuccess(
            this.notifyService.apiMessage(response, 'common.toast.saved'),
            MessageConstants.GENERAL_SUCCESS_TITLE
          );
          this.getAllAppUserRolesPagination(this.currentPage, this.pageSize);
          this.resetForm();
        } else {
          this.notifyService.showError(
            this.notifyService.apiMessage(response),
            MessageConstants.GENERAL_ERROR_TITLE
          );
        }
      },
      error: (error) => {
        this.loadingService.setLoading(false);
        this.error_message = error.error;
        this.notifyService.showError(
          isCommonErrorShow
            ? 'common.toast.internalError'
            : this.error_message,
          MessageConstants.GENERAL_ERROR_TITLE
        );
      },
    });
  }

  editAppUserRole(role: AppUserRoleResponse): void {
    this.isEdit = true;
    if (!this.commonService.isInvalidObject(role)) {
      this.appUserRoleForm.patchValue({
        Id: role.Id,
        RoleName: role.RoleName,
        RoleNameAr: (role as AppUserRoleResponse & { RoleNameAr?: string }).RoleNameAr ?? '',
        Description: role.Description,
        CreateUpdateBy: this.appUserProfileId,
        IsActive: role.IsActive,
      });
    } else {
      this.notifyService.showError(
        'security.role.notFoundToUpdate',
        MessageConstants.GENERAL_ERROR_TITLE
      );
    }
  }

  deleteAppUserRole(roleId: string): void {
    this.itemIdToDelete = roleId;
    this.confirmDialog.open();
  }

  executeDelete(): void {
    if (!this.itemIdToDelete) return;

    this.loadingService.setLoading(true);

    this.securityService.deleteAppUserRole(this.itemIdToDelete).subscribe({
      next: (response: DataResponse) => {
        this.loadingService.setLoading(false);
        if (response.Success) {
          this.notifyService.showSuccess(
            this.notifyService.apiMessage(response, 'common.toast.saved'),
            MessageConstants.GENERAL_SUCCESS_TITLE
          );
          this.getAllAppUserRolesPagination(this.currentPage, this.pageSize);
        } else {
          this.notifyService.showError(
            this.notifyService.apiMessage(response),
            MessageConstants.GENERAL_ERROR_TITLE
          );
        }
      },
      error: (error) => {
        this.loadingService.setLoading(false);
        this.error_message = error.error;
        this.notifyService.showError(
          isCommonErrorShow
            ? 'common.toast.internalError'
            : this.error_message,
          MessageConstants.GENERAL_ERROR_TITLE
        );
      },
      complete: () => {
        this.loadingService.setLoading(false);
        this.itemIdToDelete = null;
      },
    });
  }

  resetForm(): void {
    this.isEdit = false;
    this.appUserRoleForm.reset({
      Id: null,
      RoleName: '',
      RoleNameAr: '',
      Description: '',
      CreateUpdateBy: this.appUserProfileId,
      IsActive: true,
    });
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
