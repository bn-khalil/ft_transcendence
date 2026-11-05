import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getCompanyById } from '../../Services/CompanyService';
import { CompanyProfileView } from './CompanyProfile';

export default function PublicCompanyProfile() {

    //read the companyId from the url to fetch the company profile from the backend in useEffect
    const { companyId } = useParams();


    //we need to store the company because of two reasons : check the company if it is null to show the loading screen or error and also to show data if it is not null
    const [company, setCompany] = useState(null);


    //save state to know when we need to show the loading screen and when we need to show the error screen
    const [loading, setLoading] = useState(true);


    //error state to know when we need to show the error page we set it to true and check it later
    const [error, setError] = useState(false);



    //function  to fecth data  and set the state of loading and error and set data if it is fetched successfully and set error to true if it is not fetched
    //async tell javascripte that this funciton may take some time to complete and we need to wait for it to complete before we can use the data it returns
    async function fetchCompany() {
        setLoading(true);
        setError(false);

        try {
            const response = await getCompanyById(companyId);
            setCompany(response.data);
        }

        catch {
            setError(true);
        }

        finally {
            setLoading(false);
        }
    }

    //we add this function because useEffect expects a function with undefined  and we have fuction that returns a promise.
    function loadCompany() {
        fetchCompany();
    }

    // the second argument called dependency array is used to tell react when to run the useEffect function
    useEffect(loadCompany, [companyId]);



    if (loading == true) {
        return (

        <div className="p-6">

            Loading company profile...

        </div>
        );
    }

    if (error == true || company == null) {
        return (

        <div className="p-6">

            Could not load this company profile.

        </div>
        );
    }

    //the viewer prop is used to tell the CompanyProfileView component that this is a public profile and not a private profile so it will not show the edit button
    return <CompanyProfileView company={company} viewer="user" />;
}
