import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    bom_json: {
                        table: 'sys_module'
                        id: '17ba6d8c104e424db666583834201e83'
                    }
                    'generated/tailwind.css': {
                        table: 'sys_ux_theme_asset'
                        id: 'a2e8e53adaf646b6aa71a5f68e21879d'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '232026f8ca214794aebc147bef2dfb3f'
                    }
                }
                composite: [
                    {
                        table: 'sys_ux_lib_asset'
                        id: '8fd28391a6b54fb7aa53c4e0fcce4973'
                        key: {
                            name: 'x_2350307_twdaisy/main'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'ad0b15ec78a74372a186b17737466f45'
                        key: {
                            name: 'x_2350307_twdaisy/main.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'b97b87efd0a64f489ab9a6bd44613e15'
                        key: {
                            name: 'x_2350307_twdaisy/vendor-react-dom--f2587a67.js.map'
                        }
                    },
                    {
                        table: 'sys_ui_page'
                        id: 'c621b8e7b0ff45e4b0cf0e8d6d9245ac'
                        key: {
                            endpoint: 'x_2350307_twdaisy_showcase.do'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'cadfd95ce04144ac8277f92f257ddaba'
                        key: {
                            name: 'x_2350307_twdaisy/vendor-react-dom--f2587a67'
                        }
                    },
                ]
            }
        }
    }
}
