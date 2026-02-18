"""
Request handlers for auth and client views.
Prefer class-based views when complexity grows.
"""

from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login, logout
from django.contrib import messages
from django.views.decorators.http import require_POST
from .forms import SignUpForm
from .models import Record


def home(request):
   is_otp_verified = bool(
       request.user.is_authenticated and hasattr(request.user, 'is_verified') and request.user.is_verified()
   )
   can_view_records = bool(request.user.is_authenticated and is_otp_verified)
   records_data = []

   if can_view_records:
       records = Record.objects.all()
       records_data = [
           {
               'id': record.id,
               'first_name': record.first_name,
               'last_name': record.last_name,
               'city': record.city,
               'state': record.state,
               'address': record.address,
               'zipcode': record.zipcode,
               'email': record.email,
               'phone': record.phone,
               'created_at': record.created_at.strftime('%Y-%m-%d %H:%M:%S'),
           }
           for record in records
       ]

   context = {
       'records_data': records_data,
       'can_view_records': can_view_records,
       'needs_mfa_setup': bool(request.user.is_authenticated and not is_otp_verified),
   }
   return render(request, 'home.html', context)

 

@require_POST
def logout_user(request):
    logout(request)
    messages.success(request, 'You are now logged out')
    return redirect('home') 

def register_user(request):
    if request.method == "POST": 
        form = SignUpForm(request.POST)
        if form.is_valid():
            form.save()
            #Athuenticate and login
            username = form.cleaned_data['username']
            password = form.cleaned_data ['password1']
            user = authenticate(username = username, password=password)
            login(request,user)
            messages.success(request, "Account created. Set up MFA to continue.")
            return redirect('two_factor:setup')
    else:
        form = SignUpForm()
        register_react_data = {
            'form_html': form.as_p(),
            'has_errors': False,
            'errors': [],
        }
        return render(request, 'register.html', {'register_react_data': register_react_data})

    register_react_data = {
        'form_html': form.as_p(),
        'has_errors': bool(form.errors),
        'errors': [str(error) for errors in form.errors.values() for error in errors],
    }
    return render(request, 'register.html', {'register_react_data': register_react_data})


def customer_record(request, pk):
    is_otp_verified = bool(
        request.user.is_authenticated and hasattr(request.user, 'is_verified') and request.user.is_verified()
    )
    if is_otp_verified:
        customer_record = Record.objects.get(id=pk)
        record_data = {
            'id': customer_record.id,
            'first_name': customer_record.first_name,
            'last_name': customer_record.last_name,
            'phone': customer_record.phone,
            'address': customer_record.address,
            'email': customer_record.email,
            'city': customer_record.city,
            'state': customer_record.state,
            'zipcode': customer_record.zipcode,
            'created_at': customer_record.created_at.strftime('%Y-%m-%d %H:%M:%S'),
        }
        return render(request, 'record.html', {'record_data': record_data})
    if request.user.is_authenticated:
        messages.success(request, "Complete MFA setup to view this page.")
        return redirect('two_factor:setup')

    messages.success(request, "Please log in to view this page.")
    return redirect('two_factor:login')
