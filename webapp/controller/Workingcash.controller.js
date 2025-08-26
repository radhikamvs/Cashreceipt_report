sap.ui.define([
    "./BaseController",
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/Dialog",
    "sap/m/DialogType",
    "sap/m/Button",
    "sap/m/ButtonType",
    "sap/m/Label",
    "sap/m/TextArea",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "../model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, Controller, JSONModel, Dialog, DialogType, Button, ButtonType, Label, TextArea, Filter, FilterOperator, formatter) {
        "use strict";
        var oItems;
        return BaseController.extend("bcbsmn.com.cashreceiptreport.controller.Workingcash", {
            formatter: formatter,
            onInit: function () {

                /** Working Cash model */
                this.workingCashModel = new sap.ui.model.json.JSONModel();
                this.getView().setModel(this.workingCashModel, "workingCashModel");

                /** Attachment Model */
                this.attachModel = new sap.ui.model.json.JSONModel();
                this.getView().setModel(this.attachModel, "attachModel");

                this.getRouter().getRoute("RouteWorkingCash").attachPatternMatched(this._onObjectMatched, this);
            },
            onBack: function () {
                // Navigate back to Main view
                  /** clear details table model */
                  this.workingCashModel.setData(null);

                  /** Navigate back to Dashboard view */
                  this.getRouter().navTo("RouteMain");
            },
            onViewComments: function (oEvent) {
                // get the row index
                this.itemIndex = oEvent.getSource().getParent().getIndex();

                // get data
                this.aData = this.getView().getModel("workingCashModel").getProperty("/GetReceiptDetails");

                if (!this.oCommentsDialog) {
                    this.oCommentsDialog = new Dialog({
                        type: DialogType.Message,
                        title: "Comments",
                        content: [
                            new Label({
                                text: "Additional Comments",
                                labelFor: "historyNotes"
                            }),
                            new TextArea("historyNotes", {
                                width: '100%',
                                rows: 5,
                                value: this.aData.results[this.itemIndex].Notes,
                                enabled: false
                            })
                        ],
                        endButton: new Button({
                            text: "Close",
                            press: function () {
                                this.oCommentsDialog.close();
                            }.bind(this)
                        })
                    });
                } else {
                    sap.ui.getCore().byId("historyNotes").setValue(this.aData.results[this.itemIndex].Notes);
                }
                this.oCommentsDialog.open();
            },
            _onObjectMatched: function (oEvent) {
                /** clear details table model */
                this.workingCashModel.setData(null);

                // set Working Cash section as default section
                this.byId("ObjectPageLayout").setSelectedSection(this.byId("opsWorkingcash"));

                // get crn
                var sObjectId = oEvent.getParameter("arguments").Crn;
                this.getModel().metadataLoaded().then(function () {
                    var sObjectPath = this.getModel().createKey("CrnRequestSet", {
                        Crn: sObjectId,
                        Itemno: '000'
                    });
                    this._bindView("/" + sObjectPath);
                }.bind(this));
            },
            _bindView: function (sObjectPath) {
                this.hideBusyIndicator();
                var that = this;

                var sNavigationPath = sObjectPath;
                this.getModel().read(sNavigationPath, {
                    urlParameters: {
                        "$expand": "GetReceiptDetails"
                    },
                    success: function (oData) {
                        /** set data for working cash model */
                        that.workingCashModel.setData(oData);

                        /** set attachments model */
                        that._setAttachmentModel();
                    }
                });
            },
            _setAttachmentModel: function () {
                var oCrn = this.getView().byId("fcrn").getValue();
                this.getOwnerComponent().getModel().read("/AttachmentsSet", {
                    filters: [new Filter("Crn", FilterOperator.EQ, oCrn)],
                    success: function (oData) {
                        var json = new JSONModel([]);
                        json.items = [];
                        for (var i = 0; i < oData.results.length; i++) {
                            var item = {
                                Crn: oData.results[i].Crn,
                                AttachmentNo: oData.results[i].AttachmentNo,
                                UploadedBy: oData.results[i].UploadedBy,
                                IsRemovable: false,
                                FileName: oData.results[i].FileName,
                                FileType: oData.results[i].FileType,
                                FileSize: oData.results[i].FileSize,
                                FileContent: oData.results[i].FileContent
                            };
                            json.items.push(item);
                        }
                        this.attachModel.setData(json);
                    }.bind(this),
                    error: function (oError) {
                        sap.m.MessageToast.show("Error occured reading data");
                    }
                });
            }

        });
    });