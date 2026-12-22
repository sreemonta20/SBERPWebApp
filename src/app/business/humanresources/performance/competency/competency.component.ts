import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService, LoaderService, NotificationService } from '@app/core/services';
import { PerformanceService } from '@app/core/services/performance.service';
import { User } from '@app/core/class';
import { MessageConstants } from '@app/core/constants';
import { isCommonErrorShow } from '@environments/environment';
import { PagingSearchFilter } from '@app/core/interface/common';
import { ConfirmDialogComponent } from '@app/shared/confirm-dialog/confirm-dialog.component';
import { take } from 'rxjs';
import { localizedName } from '@app/core/i18n';

/** Reusable rated competencies (Communication, Ownership, ...). */
@Component({
  selector: 'app-competency',
  standalone: false,
  templateUrl: './competency.component.html',
  styleUrls: ['./competency.component.css'],
})
export class CompetencyComponent implements OnInit {
  public appUserProfileId = '';
  public isView = false; public isCreate = false; public isUpdate = false; public isDelete = false;
  public pageDisplayMessage = MessageConstants.PAGE_DISPLAY_PROHIBITION_MSG;

  public viewMode: 'list' | 'form' = 'list';
  public isEdit = false;

  public totalRows = 0; public currentPage = 1; public pageSize = 10;
  public pageCount = 0; public startPage = 1; public endPage = 0;
  public pageSizeList: number[] = this.commonService.pageSize();

  public list: any[] = [];
  public searchTerm = '';

  public form!: FormGroup;
  public deleteConfirmationMessage = '';
  private pendingDeleteId = '';
  private descriptionArLoaded = true;
  public error_message: any;
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;
  private readonly transloco = inject(TranslocoService);

  constructor(
    public router: Router,
    private formBuilder: FormBuilder,
    private performanceService: PerformanceService,
    private notifyService: NotificationService,
    private loadingService: LoaderService,
    private commonService: CommonService,
  ) {}

  ngOnInit(): void {
    this.commonService.GetLoggedInUser().pipe(take(1)).subscribe((u: User) => (this.appUserProfileId = u?.Id || ''));
    const p = this.commonService.getMenuPermission(this.router.url);
    this.isView = p.IsView; this.isCreate = p.IsCreate; this.isUpdate = p.IsUpdate; this.isDelete = p.IsDelete;
    this.initForm();
    this.loadPaging();
  }

  initForm(): void {
    this.form = this.formBuilder.group({
      id: [null],
      competencyCode: ['', Validators.required],
      name: ['', Validators.required],
      // Arabic twins: optional (decision D4), same max length as the backend columns
      nameAr: ['', [Validators.maxLength(200)]],
      description: [''],
      descriptionAr: ['', [Validators.maxLength(1000)]],
      sortOrder: [null],
      createUpdateBy: [this.appUserProfileId],
    });
  }

  loadPaging(): void {
    this.loadingService.setLoading(true);
    const filter: PagingSearchFilter = {
      SearchTerm: this.searchTerm, SortColumnName: 'CompetencyCode', SortColumnDirection: 'asc',
      PageNumber: this.currentPage, PageSize: this.pageSize,
    } as any;
    this.performanceService.getAllCompetenciesPagingWithSearch(filter as any).subscribe({
      next: (res: any) => {
        this.loadingService.setLoading(false);
        if (res?.success && res.result) {
          this.list = res.result.items || [];
          this.totalRows = res.result.rowCount || 0;
          this.pageCount = res.result.pageCount || 0;
          this.currentPage = res.result.currentPage || this.currentPage;
          this.updatePageIndices();
        } else { this.list = []; this.totalRows = 0; this.pageCount = 0; }
      },
      error: (e) => this.handleError(e),
    });
  }

  openCreateForm(): void { if (!this.isCreate) return; this.isEdit = false; this.descriptionArLoaded = true; this.initForm(); this.viewMode = 'form'; }
  edit(row: any): void {
    if (!this.isUpdate) return;
    this.isEdit = true;
    this.descriptionArLoaded = row?.descriptionAr !== undefined;
    this.form.reset();
    this.form.patchValue({ ...row, nameAr: row?.nameAr ?? '', descriptionAr: row?.descriptionAr ?? '', createUpdateBy: this.appUserProfileId });
    this.viewMode = 'form';
    // The paging list has no DescriptionAr: read it from the lookup (it returns both Arabic fields).
    if (!this.descriptionArLoaded) {
      this.performanceService.getCompetenciesLookup().subscribe({
        next: (res: any) => {
          const match = (Array.isArray(res?.result) ? res.result : []).find((c: any) => (c.id ?? c.Id) === row.id);
          if (match && this.form.value.id === row.id) {
            this.descriptionArLoaded = true;
            if (this.form.get('descriptionAr')?.pristine) {
              this.form.patchValue({ descriptionAr: match.descriptionAr ?? match.DescriptionAr ?? '' });
            }
          }
        },
        error: () => {},
      });
    }
  }
  cancelForm(): void { this.viewMode = 'list'; this.isEdit = false; }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notifyService.showWarning('validation.formInvalid', MessageConstants.GENERAL_WARNING_TITLE);
      return;
    }
    const request = { actionName: this.isEdit ? 'Update' : 'Save', ...this.form.value, createUpdateBy: this.appUserProfileId };
    // Arabic description not read and not typed: send null so the backend keeps the stored value.
    if (this.isEdit && !this.descriptionArLoaded && this.form.get('descriptionAr')?.pristine) {
      request.descriptionAr = null;
    }
    this.loadingService.setLoading(true);
    this.performanceService.createUpdateCompetency(request).subscribe({
      next: (res: any) => {
        this.loadingService.setLoading(false);
        if (res?.success) { this.notifyService.showSuccess(this.notifyService.apiMessage(res, 'common.toast.saved'), MessageConstants.GENERAL_SUCCESS_TITLE); this.viewMode = 'list'; this.loadPaging(); }
        else this.notifyService.showWarning(this.notifyService.apiMessage(res, 'performance.toast.saveFailed'), MessageConstants.GENERAL_WARNING_TITLE);
      },
      error: (e) => this.handleError(e),
    });
  }

  remove(row: any): void {
    if (!this.isDelete || !row?.id) return;
    this.pendingDeleteId = row.id;
    this.deleteConfirmationMessage = this.transloco.translate('performance.competency.confirmRemove', { name: localizedName(row, 'name', this.transloco.getActiveLang()) });
    this.confirmDialog?.open();
  }

  executeDelete(): void {
    if (!this.pendingDeleteId) return;
    this.loadingService.setLoading(true);
    this.performanceService.deleteCompetency(this.pendingDeleteId).subscribe({
      next: (res: any) => {
        this.loadingService.setLoading(false);
        if (res?.success) { this.notifyService.showSuccess(this.notifyService.apiMessage(res, 'common.toast.deleted'), MessageConstants.GENERAL_SUCCESS_TITLE); this.loadPaging(); }
        else this.notifyService.showWarning(this.notifyService.apiMessage(res, 'performance.toast.removeFailed'), MessageConstants.GENERAL_WARNING_TITLE);
        this.pendingDeleteId = '';
      },
      error: (e) => { this.handleError(e); this.pendingDeleteId = ''; },
    });
  }

  changePage(page: number): void { if (page >= 1 && page <= this.pageCount) { this.currentPage = page; this.loadPaging(); } }
  changePageSize(event: any): void { this.pageSize = +event.target.value; this.currentPage = 1; this.loadPaging(); }
  search(): void { this.currentPage = 1; this.loadPaging(); }
  updatePageIndices(): void { this.startPage = (this.currentPage - 1) * this.pageSize + 1; this.endPage = this.startPage - 1 + this.list.length; }

  private handleError(error: any): void {
    this.loadingService.setLoading(false);
    this.error_message = error?.error;
    this.notifyService.showError(isCommonErrorShow ? 'common.toast.internalError' : (this.error_message || 'common.toast.unexpected'), MessageConstants.GENERAL_ERROR_TITLE);
  }
}
