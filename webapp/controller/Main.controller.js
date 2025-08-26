sap.ui.define([
  "./BaseController",
  "sap/ui/core/mvc/Controller",
  "sap/ui/export/library",
  "sap/m/MessageBox",
  "sap/m/MessageToast",
  "sap/ui/export/Spreadsheet"
],
  function (BaseController, Controller, exportLibrary, MessageBox, MessageToast, Spreadsheet) {
    "use strict";

    return BaseController.extend("bcbsmn.com.cashreceiptreport.controller.Main", {
      onInit: function () {

        var oModel = this.getOwnerComponent().getModel();
        oModel.setSizeLimit(99999999);

        /** initialize the busy dialog */
        this.oBusyDialog = new sap.m.BusyDialog();

      },
      onClear: function () {

        this.oBusyDialog.open();
        /** clear all filter bar fields */
        this.getView().byId("fcCrn").setValue(null);
        this.getView().byId("fcCheckno").setValue(null);
        this.getView().byId("fcMemberid").setValue(null);
        this.getView().byId("fcClaimno").setValue(null);
        this.getView().byId("fcCreatedBy").setSelectedKeys(null);
        this.getView().byId("fcCreatedOn").setValue(null);

        /** reload data without any filters */
        var aCurrentFilterValues = [];
        this.byId("resultsTable").bindRows({
          path: "/CrnRequestSet", filters: aCurrentFilterValues
        });
        this.byId("resultsTable").getBinding("rows").refresh();

        this._updateListItemCount();

        /** Close Busy Dialog */
        this.oBusyDialog.close();
      },
      onSearch: function () {
        /** Check if atleast one field is entered */
        if (this.getView().byId("fcCrn").getValue() === "" &&
          this.getView().byId("fcCheckno").getValue() === "" &&
          this.getView().byId("fcMemberid").getValue() === "" &&
          this.getView().byId("fcClaimno").getValue() === "" &&
          this.getView().byId("fcCreatedBy").getSelectedKeys().length === 0 &&
          this.getView().byId("fcCreatedOn").getValue() === '') {
          MessageBox.show("Fill in atleast one filter field", {
            icon: sap.m.MessageBox.Icon.ERROR,
            title: "Error"
          });
          return;
        }

        /** open busy indicator */
        this.oBusyDialog.open();

        /** get filter values */
        var aFilters = this._getFilterValues();

        /** get data and bind to table */
        var oTable = this.getView().byId("resultsTable");
        oTable.bindRows({
          path: "/CrnRequestSet", filters: aFilters,
        });
        oTable.getBinding("rows").refresh();

        /** update record count */
        this._updateListItemCount();

        /** cloe busy indicator */
        this.oBusyDialog.close();

      },
      onExcelDownload: function () {
        var EdmType = exportLibrary.EdmType;
        var oDataBinding = this.byId("resultsTable").getBinding("rows");
        var sServicePath = "/sap.app/dataSources/mainService/uri";
        var sServiceUrl =
          this.getOwnerComponent().getManifestEntry(sServicePath);

        var aCols = [
          {
            label: "CRN/VDCK",
            property: "Crn",
            width: 7,
          },
          {
            label: "Check Number",
            property: "Checknumber",
            type: EdmType.Number,
            scale: 0,
          },
          {
            label: "Payee Name",
            property: "Payeename",
            width: 30,
          },
          {
            label: "Check Amount",
            property: "Checkamount",
            type: EdmType.Number,
            scale: 2,
            delimiter: true,
          },
          {
            label: "Deposit Date",
            property: "Depositdate",
            type: EdmType.Date,
          },
          {
            label: "Assigned Amount",
            property: "Assignedamt",
            type: EdmType.Number,
            scale: 2,
            delimiter: true,
          },
          {
            label: "Member Id",
            property: "Memberid",
          },
          {
            label: "Claim Number",
            property: "Claimnumber",
          },
          {
            label: "BCBS Refund Check #",
            property: "Prn",
          },
          {
            label: "Task",
            property: "Taskdesc",
          },
          {
            label: "Group",
            property: "Groupdesc",
            width: 20,
          },
          {
            label: "Person",
            property: "Person",
          },
          {
            label: "Latest Notes",
            property: "Latestnote",
          },
          {
            label: "Claim Entered By",
            property: "Ernam",
          },
          {
            label: "Claim Entered On",
            property: "Erdat",
            type: EdmType.Date,
          }
        ];

        var mSettings = {
          workbook: {
            columns: aCols,
            context: { sheetName: "CRN details" },
          },
          dataSource: {
            type: "OData",
            useBatch: false,
            serviceUrl: sServiceUrl,
            headers: oDataBinding.getModel().getHeaders(),
            dataUrl: oDataBinding.getDownloadUrl(),
            count: oDataBinding.getLength(),
            sizeLimit: 100000,
          },

          fileName: "RADAR Report.xlsx",
          worker: false,
        };
        var oSheet = new Spreadsheet(mSettings);
        oSheet
          .build()
          .then(function () {
            MessageToast.show("Spreadsheet export has finished");
          })
          .finally(function () {
            oSheet.destroy();
          });
      },
      onDisplayCrn: function (oEvent) {
        this.showBusyIndicator();
        var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
        oRouter.navTo("RouteWorkingCash", {
          Crn: oEvent.getSource().getText()
        });
      },
      _getFilterValues: function (oEvent) {
        var aFilterValues = [];

        /** Crn */
        let oCrn = this.getView().byId("fcCrn").getValue();
        if (oCrn != '') {
          aFilterValues.push(new sap.ui.model.Filter("Crn", "EQ", oCrn));
        }

        /** Check number*/
        let oCheckno = this.getView().byId("fcCheckno").getValue();
        if (oCheckno != '') {
          aFilterValues.push(new sap.ui.model.Filter("Checknumber", "EQ", oCheckno));
        }

        /** Member id*/
        let oMemberid = this.getView().byId("fcMemberid").getValue();
        if (oMemberid != '') {
          aFilterValues.push(new sap.ui.model.Filter("Memberid", "EQ", oMemberid));
        }

        /** Claim number*/
        let oClaimno = this.getView().byId("fcClaimno").getValue();
        if (oClaimno != '') {
          aFilterValues.push(new sap.ui.model.Filter("Claimnumber", "EQ", oClaimno));
        }

        /** Claim Entered By */
        let oCreatedBy = this.getView().byId("fcCreatedBy").getSelectedKeys();
        oCreatedBy.forEach(cc => aFilterValues.push(new sap.ui.model.Filter("Ernam", "EQ", cc)));


        /** Claim Entered On */
        let ToDate;
        var oDate = this.getView().byId("fcCreatedOn");
        if (oDate.mProperties.value !== "") {
          const myArray = oDate.mProperties.value.split("-");
          if (myArray[0].replace(/\s/g, '') === myArray[1].replace(/\s/g, '')) {
            ToDate = oDate.mProperties.dateValue;
          } else {
            ToDate = oDate.mProperties.secondDateValue;
          }
          aFilterValues.push(new sap.ui.model.Filter("Erdat", "BT", oDate.mProperties.dateValue,
            ToDate));
        }

        return aFilterValues;
      },
      _updateListItemCount: function () {
        var that = this;

        /** update total record count */
        var oBinding = this.getView().byId("resultsTable").getBinding("rows");
        oBinding.attachChange(function (sReason) {
          that.getView().byId("tTabHeader").setText("Results (" + oBinding.getLength() + ")");
        });
      }
    });
  });
