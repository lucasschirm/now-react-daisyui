import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    bom_json: {
                        table: 'sys_module'
                        id: 'b7b1336a9f1d437bbc4ab4902606da0b'
                    }
                    'generated/tailwind.css': {
                        table: 'sys_ux_theme_asset'
                        id: 'a332dfb01af5494eb5c833efe8d86507'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '5fce2221796b4b0eb5fb115c36f73930'
                    }
                }
                composite: [
                    {
                        table: 'sys_ux_lib_asset'
                        id: '0b2232644f3d4fac950502bce9c32f89'
                        key: {
                            name: 'x_tailwind_daisyui/main'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '0bc72c5525c84da7a05b1a555da943a4'
                        key: {
                            name: 'x_tailwind_daisyui/vendor-react-dom--f2587a67'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '7ed2006d2f7045a5957d90afa888c675'
                        deleted: true
                        key: {
                            name: 'x_tailwind_daisyui/vendor-react-dom--37d902c4'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '922cf366201248dc80f4a416cb287761'
                        deleted: true
                        key: {
                            name: 'x_tailwind_daisyui/vendor-react-dom--37d902c4.js.map'
                        }
                    },
                    {
                        table: 'sys_ui_page'
                        id: 'a4a24f4d469f4a5a825e3a670c9c8f38'
                        key: {
                            endpoint: 'x_tailwind_daisyui_showcase.do'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'a7781d253c79436eb55d51ed91df1a6a'
                        key: {
                            name: 'x_tailwind_daisyui/vendor-react-dom--f2587a67.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'd0670655389643a3993d0055368dc90a'
                        key: {
                            name: 'x_tailwind_daisyui/main.js.map'
                        }
                    },
                ]
            }
        }
    }
}
